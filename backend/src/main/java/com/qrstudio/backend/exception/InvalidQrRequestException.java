package com.qrstudio.backend.exception;

/** Erreur métier : la requête est syntaxiquement correcte mais son contenu est invalide. */
public class InvalidQrRequestException extends RuntimeException {
    public InvalidQrRequestException(String message) {
        super(message);
    }
}
