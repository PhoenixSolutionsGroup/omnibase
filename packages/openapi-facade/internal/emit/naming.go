package emit

import (
	"strings"
	"unicode"
)

var initialisms = map[string]string{
	"api":   "API",
	"db":    "DB",
	"html":  "HTML",
	"http":  "HTTP",
	"https": "HTTPS",
	"id":    "ID",
	"ip":    "IP",
	"json":  "JSON",
	"jwt":   "JWT",
	"sql":   "SQL",
	"uri":   "URI",
	"url":   "URL",
	"uuid":  "UUID",
}

func Words(input string) []string {
	var chunks []string
	var current []rune
	flush := func() {
		if len(current) > 0 {
			chunks = append(chunks, string(current))
			current = nil
		}
	}
	for _, r := range input {
		if unicode.IsLetter(r) || unicode.IsDigit(r) {
			current = append(current, r)
			continue
		}
		flush()
	}
	flush()

	var words []string
	for _, chunk := range chunks {
		words = append(words, splitPascal(chunk)...)
	}
	return words
}

func splitPascal(input string) []string {
	runes := []rune(input)
	if len(runes) == 0 {
		return nil
	}
	var out []string
	start := 0
	for index := 1; index < len(runes); index++ {
		prev := runes[index-1]
		cur := runes[index]
		nextLower := index+1 < len(runes) && unicode.IsLower(runes[index+1])
		if unicode.IsUpper(cur) && (unicode.IsLower(prev) || unicode.IsDigit(prev) || (unicode.IsUpper(prev) && nextLower)) {
			out = append(out, string(runes[start:index]))
			start = index
		}
	}
	out = append(out, string(runes[start:]))
	return out
}

func Pascal(input string) string {
	words := Words(input)
	var builder strings.Builder
	for _, word := range words {
		lower := strings.ToLower(word)
		if value, ok := initialisms[lower]; ok {
			builder.WriteString(value)
			continue
		}
		runes := []rune(lower)
		runes[0] = unicode.ToUpper(runes[0])
		builder.WriteString(string(runes))
	}
	return builder.String()
}

func Camel(input string) string {
	value := Pascal(input)
	if value == "" {
		return ""
	}
	if value == strings.ToUpper(value) {
		return strings.ToLower(value)
	}
	runes := []rune(value)
	runes[0] = unicode.ToLower(runes[0])
	return string(runes)
}

func IsIdentifier(input string) bool {
	if input == "" {
		return false
	}
	for index, r := range input {
		if index == 0 {
			if !unicode.IsLetter(r) && r != '_' && r != '$' {
				return false
			}
			continue
		}
		if !unicode.IsLetter(r) && !unicode.IsDigit(r) && r != '_' && r != '$' {
			return false
		}
	}
	return true
}

func TSMethodName(input string) string {
	if IsIdentifier(input) {
		return input
	}
	return Camel(input)
}

func Joined(namespace []string, transform func(string) string) string {
	var builder strings.Builder
	for _, segment := range namespace {
		builder.WriteString(transform(segment))
	}
	return builder.String()
}
