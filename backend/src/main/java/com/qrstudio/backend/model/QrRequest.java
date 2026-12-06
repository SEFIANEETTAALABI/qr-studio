package com.qrstudio.backend.model;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Requête de génération. Selon le type :
 * TEXT / URL / PHONE -> "content"
 * EMAIL              -> "email" (ou "content"), "subject", "message"
 * WIFI               -> "ssid", "password", "security"
 */
public record QrRequest(
        @NotNull(message = "Le type de QR Code est obligatoire")
        QrType type,

        @Size(max = 2000, message = "Le contenu ne doit pas dépasser 2000 caractères")
        String content,

        @Min(value = 100, message = "La taille minimale est 100 px")
        @Max(value = 1000, message = "La taille maximale est 1000 px")
        Integer size,

        @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Couleur des modules invalide (format #RRGGBB)")
        String foregroundColor,

        @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "Couleur de fond invalide (format #RRGGBB)")
        String backgroundColor,

        ErrorCorrection errorCorrection,

        @Min(value = 0, message = "La marge minimale est 0")
        @Max(value = 10, message = "La marge maximale est 10")
        Integer margin,

        @Size(max = 254, message = "Adresse email trop longue")
        String email,

        @Size(max = 200, message = "Le sujet ne doit pas dépasser 200 caractères")
        String subject,

        @Size(max = 1000, message = "Le message ne doit pas dépasser 1000 caractères")
        String message,

        @Size(max = 32, message = "Le SSID ne doit pas dépasser 32 caractères")
        String ssid,

        @Size(max = 63, message = "Le mot de passe Wi-Fi ne doit pas dépasser 63 caractères")
        String password,

        WifiSecurity security
) {
    /** Valeurs par défaut appliquées quand un champ optionnel est absent. */
    public QrRequest {
        if (size == null) size = 300;
        if (foregroundColor == null || foregroundColor.isBlank()) foregroundColor = "#000000";
        if (backgroundColor == null || backgroundColor.isBlank()) backgroundColor = "#FFFFFF";
        if (errorCorrection == null) errorCorrection = ErrorCorrection.M;
        if (margin == null) margin = 2;
        if (security == null) security = WifiSecurity.WPA;
    }
}
