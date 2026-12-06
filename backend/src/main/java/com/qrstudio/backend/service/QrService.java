package com.qrstudio.backend.service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.net.URI;
import java.net.URISyntaxException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.WriterException;
import com.google.zxing.client.j2se.MatrixToImageConfig;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import com.qrstudio.backend.exception.InvalidQrRequestException;
import com.qrstudio.backend.model.QrRequest;
import com.qrstudio.backend.model.WifiSecurity;

@Service
public class QrService {

    private static final Pattern EMAIL =
            Pattern.compile("^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");
    private static final Pattern PHONE = Pattern.compile("^\\+?[0-9]{6,15}$");
    /** Ratio de contraste minimal (WCAG) entre modules et fond pour rester lisible. */
    private static final double MIN_CONTRAST = 3.0;

    public byte[] generate(QrRequest req) {
        String payload = buildPayload(req);
        int fg = parseColor(req.foregroundColor());
        int bg = parseColor(req.backgroundColor());
        checkContrast(fg, bg);
        return render(payload, req, fg, bg);
    }

    // ---------- Construction du contenu selon le type ----------

    private String buildPayload(QrRequest r) {
        return switch (r.type()) {
            case TEXT -> requireNotBlank(r.content(), "Le texte est obligatoire");
            case URL -> buildUrl(r.content());
            case EMAIL -> buildEmail(r);
            case PHONE -> buildPhone(r.content());
            case WIFI -> buildWifi(r);
        };
    }

    private String buildUrl(String content) {
        String url = requireNotBlank(content, "L'URL est obligatoire").trim();
        try {
            URI uri = new URI(url);
            String scheme = uri.getScheme();
            boolean httpScheme = "http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme);
            if (!httpScheme || uri.getHost() == null) {
                throw new InvalidQrRequestException(
                        "URL invalide : elle doit commencer par http:// ou https:// et contenir un nom de domaine");
            }
        } catch (URISyntaxException e) {
            throw new InvalidQrRequestException("URL invalide : format incorrect");
        }
        return url;
    }

    private String buildEmail(QrRequest r) {
        String address = firstNonBlank(r.email(), r.content());
        requireNotBlank(address, "L'adresse email est obligatoire");
        address = address.trim();
        if (!EMAIL.matcher(address).matches()) {
            throw new InvalidQrRequestException("Adresse email invalide");
        }
        List<String> params = new ArrayList<>();
        if (notBlank(r.subject())) params.add("subject=" + urlEncode(r.subject()));
        if (notBlank(r.message())) params.add("body=" + urlEncode(r.message()));
        return "mailto:" + address + (params.isEmpty() ? "" : "?" + String.join("&", params));
    }

    private String buildPhone(String content) {
        requireNotBlank(content, "Le numéro de téléphone est obligatoire");
        String cleaned = content.replaceAll("[\\s\\-().]", "");
        if (!PHONE.matcher(cleaned).matches()) {
            throw new InvalidQrRequestException(
                    "Numéro de téléphone invalide (6 à 15 chiffres, « + » autorisé au début, ex. +212600000000)");
        }
        return "tel:" + cleaned;
    }

    private String buildWifi(QrRequest r) {
        requireNotBlank(r.ssid(), "Le nom du réseau (SSID) est obligatoire");
        WifiSecurity security = r.security();
        String password = r.password() == null ? "" : r.password();

        if (security == WifiSecurity.NONE) {
            return "WIFI:T:nopass;S:" + escapeWifi(r.ssid()) + ";;";
        }
        if (password.isEmpty()) {
            throw new InvalidQrRequestException("Le mot de passe est obligatoire pour un réseau " + security);
        }
        if (security == WifiSecurity.WPA && (password.length() < 8 || password.length() > 63)) {
            throw new InvalidQrRequestException("Un mot de passe WPA doit contenir entre 8 et 63 caractères");
        }
        return "WIFI:T:" + security.name() + ";S:" + escapeWifi(r.ssid()) + ";P:" + escapeWifi(password) + ";;";
    }

    /** Échappe \ ; , : " comme l'exige le format WIFI: des lecteurs de QR Codes. */
    private String escapeWifi(String s) {
        return s.replaceAll("([\\\\;,:\"])", "\\\\$1");
    }

    // ---------- Couleurs et contraste ----------

    private int parseColor(String hex) {
        return Integer.parseInt(hex.substring(1), 16);
    }

    private void checkContrast(int fg, int bg) {
        double l1 = luminance(fg);
        double l2 = luminance(bg);
        double ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        if (ratio < MIN_CONTRAST) {
            throw new InvalidQrRequestException(
                    "Contraste insuffisant entre les modules et le fond : le QR Code risque d'être illisible");
        }
    }

    private double luminance(int rgb) {
        double r = channel((rgb >> 16) & 0xFF);
        double g = channel((rgb >> 8) & 0xFF);
        double b = channel(rgb & 0xFF);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }

    private double channel(int value) {
        double c = value / 255.0;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    }

    // ---------- Génération de l'image avec ZXing ----------

    private byte[] render(String payload, QrRequest r, int fg, int bg) {
        Map<EncodeHintType, Object> hints = new EnumMap<>(EncodeHintType.class);
        hints.put(EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.valueOf(r.errorCorrection().name()));
        hints.put(EncodeHintType.CHARACTER_SET, "UTF-8");
        hints.put(EncodeHintType.MARGIN, r.margin());

        try {
            BitMatrix matrix = new QRCodeWriter()
                    .encode(payload, BarcodeFormat.QR_CODE, r.size(), r.size(), hints);
            MatrixToImageConfig config = new MatrixToImageConfig(0xFF000000 | fg, 0xFF000000 | bg);
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(matrix, "PNG", out, config);
            return out.toByteArray();
        } catch (WriterException e) {
            throw new InvalidQrRequestException(
                    "Le contenu dépasse la capacité maximale du QR Code : raccourcissez-le ou baissez le niveau de correction d'erreurs");
        } catch (IOException e) {
            throw new IllegalStateException("Erreur lors de la génération de l'image PNG", e);
        }
    }

    // ---------- Utilitaires ----------

    private String requireNotBlank(String value, String message) {
        if (!notBlank(value)) throw new InvalidQrRequestException(message);
        return value;
    }

    private boolean notBlank(String s) {
        return s != null && !s.isBlank();
    }

    private String firstNonBlank(String a, String b) {
        return notBlank(a) ? a : b;
    }

    private String urlEncode(String s) {
        return URLEncoder.encode(s, StandardCharsets.UTF_8).replace("+", "%20");
    }
}
