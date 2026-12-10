import Testing
@testable import WritingAssistant

/// These run the real on-device model, so they need Apple Intelligence enabled. They check
/// the prompt failures seen while building: replying instead of translating, drifting into
/// English, changing facts, and echoing the <text> fence.
@MainActor
struct WriterTests {
    @Test func translatesVietnameseToEnglishInsteadOfReplying() async throws {
        let output = try await Writer.write(.translate, text: "Tôi muốn xây dựng một ứng dụng giúp viết email chuyên nghiệp hơn. Bạn có thể giúp tôi không?")
        #expect(TextLanguage.detect(output) == .english)
        #expect(output.lowercased().contains("email"))
    }

    @Test func translatesEnglishToVietnamese() async throws {
        let output = try await Writer.write(.translate, text: "Can you send me the report by Friday? Thanks a lot.")
        #expect(TextLanguage.detect(output) == .vietnamese)
    }

    @Test func fixesEnglishGrammar() async throws {
        let output = try await Writer.write(.fixGrammar, text: "She dont know what she want to doing tomorrow.")
        #expect(output.contains("doesn't") || output.contains("does not"))
    }

    @Test func rewritesProfessionallyInTheSameLanguage() async throws {
        let output = try await Writer.write(.professional, text: "hey boss, cant come tmr, sick lol. will finish the thing monday")
        #expect(TextLanguage.detect(output) == .english)
        #expect(!output.contains("lol"))
    }

    @Test func summarizesWithoutEchoingTheFence() async throws {
        let text = "Atomic Habits argues that small improvements of one percent a day compound into remarkable results. Rather than setting goals, Clear recommends building systems. He describes four laws of behavior change: make it obvious, make it attractive, make it easy, and make it satisfying. Habits are tied to identity, so the most effective change is to focus on who you wish to become."
        let output = try await Writer.write(.summarize, text: text)
        #expect(!output.contains("<text>"))
        #expect(output.count < text.count)
    }

    @Test func writesEmailInVietnameseKeepingTheFacts() async throws {
        let output = try await Writer.write(.email, text: "xin nghỉ phép thứ 6 tuần này, lý do việc gia đình, đã bàn giao việc cho Nam")
        #expect(TextLanguage.detect(output) == .vietnamese)
        #expect(output.contains("Nam"))
        #expect(output.lowercased().contains("thứ 6") || output.lowercased().contains("thứ sáu"))
    }

    @Test func writesReportInTheNotesLanguage() async throws {
        // Words like "bắn", "súng" or "xì tố" trip Apple's guardrail, so keep these notes neutral.
        let output = try await Writer.write(.report, text: "tuần 49: ra mắt game mới với 13 màn chơi, đăng 10 video mỗi tuần, việc tiếp theo: làm app trợ lý viết")
        #expect(TextLanguage.detect(output) == .vietnamese)
        #expect(output.contains("13"))
    }
}
