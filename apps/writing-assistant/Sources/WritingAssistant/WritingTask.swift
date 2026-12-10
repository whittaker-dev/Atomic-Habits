import NaturalLanguage

/// The app only works between Vietnamese and English, so anything that is not
/// Vietnamese is treated as English.
enum TextLanguage {
    case vietnamese, english

    static func detect(_ text: String) -> TextLanguage {
        NLLanguageRecognizer.dominantLanguage(for: text) == .vietnamese ? .vietnamese : .english
    }

    var name: String { self == .vietnamese ? "Vietnamese" : "English" }
    var other: TextLanguage { self == .vietnamese ? .english : .vietnamese }
}

enum WritingTask: CaseIterable, Identifiable {
    case fixGrammar, professional, translate, summarize, email, report

    var id: Self { self }

    var title: String {
        switch self {
        case .fixGrammar: "Sửa ngữ pháp"
        case .professional: "Viết chuyên nghiệp"
        case .translate: "Dịch Việt ⇄ Anh"
        case .summarize: "Tóm tắt"
        case .email: "Viết email"
        case .report: "Viết báo cáo"
        }
    }

    var symbol: String {
        switch self {
        case .fixGrammar: "checkmark.circle"
        case .professional: "briefcase"
        case .translate: "globe"
        case .summarize: "list.bullet.rectangle"
        case .email: "envelope"
        case .report: "doc.text"
        }
    }

    /// The output language is always named explicitly. Left to itself the on-device
    /// model drifts into English and changes facts (it turned "thứ 6" into "Wednesday").
    func prompt(for text: String) -> String {
        let language = TextLanguage.detect(text)
        let instruction = switch self {
        case .fixGrammar:
            "Correct the grammar, spelling and punctuation of the text. Change as little as possible and keep it in \(language.name)."
        case .professional:
            "Rewrite the text in a clear, professional tone, in \(language.name). Keep the meaning and every fact."
        case .translate:
            "Translate the text into \(language.other.name)."
        case .summarize:
            "Summarize the text in \(language.name) in 2-3 short sentences."
        case .email:
            "Write a complete, professional email in \(language.name) based on the notes in the text. Start with a subject line. Keep every fact from the notes exactly (days, names, numbers); do not invent new facts."
        case .report:
            "Write a short, well-structured report in \(language.name) based on the notes in the text, with headings and bullet points. Keep every fact from the notes exactly; do not invent new facts."
        }
        return "\(instruction)\n\n<text>\n\(text)\n</text>"
    }
}
