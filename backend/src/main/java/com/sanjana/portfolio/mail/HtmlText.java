package com.sanjana.portfolio.mail;

/**
 * Escapes text before it goes into the HTML email.
 * Without this, a visitor could type <script> or a fake link into the form
 * and it would be treated as real HTML in your inbox.
 */
public final class HtmlText {

    private HtmlText() {
    }

    public static String escape(String value) {
        if (value == null) {
            return "";
        }
        StringBuilder out = new StringBuilder(value.length() + 16);
        for (int i = 0; i < value.length(); i++) {
            char c = value.charAt(i);
            switch (c) {
                case '&' -> out.append("&amp;");
                case '<' -> out.append("&lt;");
                case '>' -> out.append("&gt;");
                case '"' -> out.append("&quot;");
                case '\'' -> out.append("&#39;");
                default -> out.append(c);
            }
        }
        return out.toString();
    }
}
