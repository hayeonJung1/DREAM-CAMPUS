package com.dreamcampus.backend.exam;

import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.safety.Safelist;
import org.springframework.stereotype.Component;

import java.util.Set;

/** 오답노트 HTML에서 위험한 태그·속성·스타일·이미지 주소를 걸러낸다 (XSS 방지). */
@Component
public class NoteHtmlSanitizer {

    private static final Safelist NOTE_HTML_SAFELIST = Safelist.relaxed()
            .addTags("mark", "span")
            .addAttributes(":all", "style")
            .addAttributes("img", "src", "alt", "title", "width", "height")
            .preserveRelativeLinks(true);

    private static final Set<String> ALLOWED_STYLES = Set.of(
            "color",
            "background-color",
            "font-size",
            "text-align",
            "font-weight",
            "font-style",
            "text-decoration",
            "font-family"
    );

    public String sanitize(String html, Long userId) {
        Document document = Jsoup.parseBodyFragment(html == null ? "" : html);

        for (Element image : document.select("img")) {
            String src = image.attr("src");
            String allowedPrefix = "/api/exams/notes/images/" + userId + "/";

            if (!src.startsWith(allowedPrefix)
                    || !src.matches("^/api/exams/notes/images/[0-9]+/[a-fA-F0-9-]+\\.(png|jpg|webp)$")) {
                image.remove();
            }
        }

        for (Element element : document.body().getAllElements()) {
            if (!element.hasAttr("style")) {
                continue;
            }

            StringBuilder safeStyle = new StringBuilder();

            for (String declaration : element.attr("style").split(";")) {
                String[] parts = declaration.split(":", 2);

                if (parts.length != 2) {
                    continue;
                }

                String property = parts[0].trim().toLowerCase();
                String value = parts[1].trim();
                String lowerValue = value.toLowerCase();

                if (ALLOWED_STYLES.contains(property)
                        && !lowerValue.contains("url(")
                        && !lowerValue.contains("expression")
                        && !lowerValue.contains("javascript")
                        && !lowerValue.contains("\\")) {

                    if (!safeStyle.isEmpty()) {
                        safeStyle.append(';');
                    }

                    safeStyle.append(property).append(':').append(value);
                }
            }

            if (safeStyle.isEmpty()) {
                element.removeAttr("style");
            } else {
                element.attr("style", safeStyle.toString());
            }
        }

        return Jsoup.clean(document.body().html(), "", NOTE_HTML_SAFELIST);
    }
}