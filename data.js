// Dữ liệu gốc được trích xuất chính xác từ bộ file PDF: Pickleball_Spielplan_20102026
// 4 bảng (A, B, C, D) • 40 vận động viên • 60 trận đấu vòng bảng (Vorrunde) trên 4 sân (Courts 1–4)

window.PICKLEBALL_SEED_DATA = {
  meta: {
    title: "Pickleball Turnier 2026",
    subtitle: "Vòng bảng • 4 Sân • 40 Vận động viên • 60 Trận đấu",
    subtitleDe: "Vorrunde • 4 Courts • 40 Spieler • 60 Spiele",
    dateLabel: "20.10.2026",
    timeRange: "10:30 – 14:15",
    location: "Courts 1 – 4",
    sourceRef: "Pickleball_Spielplan_20102026",
    noteVi: "Ghi điểm cuối cùng vào hai ô tỷ số. Chỉ những kết quả đầy đủ và hợp lệ mới được tính vào bảng xếp hạng. Ở mỗi bảng, hai hạt giống Top-8 chỉ gặp nhau 2 lần.",
    noteDe: "Endstände in die beiden Punktespalten eintragen. Nur vollständige, gültige Ergebnisse zählen. Vorrunde auf Courts 1 bis 4. In jeder Gruppe spielen die beiden Top-8-Setzplätze nur zweimal gegeneinander."
  },
  config: {
    winPoints: 2,
    drawPoints: 1,
    lossPoints: 0,
    qualifyCount: 16,
    allowDraws: false,
    defaultTargetPoints: 11,
    vorrundeTarget: 11,
    vorrundeMax: 15,
    vorrundeWinBy: 2,
    finalTarget: 15,
    finalMax: 21,
    finalWinBy: 2,
    finalSeedingMode: "by-group",
    "hideFinalsTab": false,
    strictScoring: true
  },
  groups: [
    {
      id: "A",
      court: 1,
      nameVi: "Bảng A",
      nameDe: "Gruppe A",
      color: "#0284C7",
      players: [
        { seed: 1, name: "Bùi Tấn Tài" },
        { seed: 2, name: "Hồng Trí Vương" },
        { seed: 3, name: "Bùi Minh Nghĩa" },
        { seed: 4, name: "Kathrin Elges" },
        { seed: 5, name: "Michael Gutsch" },
        { seed: 6, name: "Đinh Tuyết Nhung" },
        { seed: 7, name: "Đức Duy Vũ" },
        { seed: 8, name: "Hoàng Phương (MLTravel)" },
        { seed: 9, name: "Phú Đức Nguyễn" },
        { seed: 10, name: "Minh Hương Phạm" }
      ]
    },
    {
      id: "B",
      court: 2,
      nameVi: "Bảng B",
      nameDe: "Gruppe B",
      color: "#059669",
      players: [
        { seed: 1, name: "Ngô Đàm Linh" },
        { seed: 2, name: "Pinky Nguyễn" },
        { seed: 3, name: "a Lân (Viettin)" },
        { seed: 4, name: "Martin" },
        { seed: 5, name: "Tùng (Sovo)" },
        { seed: 6, name: "Edi Vũ" },
        { seed: 7, name: "Bùi Sơn Tùng" },
        { seed: 8, name: "Mai Anh Nguyễn" },
        { seed: 9, name: "Quỳnh Hương Nguyễn" },
        { seed: 10, name: "Kim Phụng Nguyễn" }
      ]
    },
    {
      id: "C",
      court: 3,
      nameVi: "Bảng C",
      nameDe: "Gruppe C",
      color: "#D97706",
      players: [
        { seed: 1, name: "Đức Hải" },
        { seed: 2, name: "Panda" },
        { seed: 3, name: "Elisa Phạm" },
        { seed: 4, name: "Patrick" },
        { seed: 5, name: "Gretel" },
        { seed: 6, name: "Jakub" },
        { seed: 7, name: "Hải Long" },
        { seed: 8, name: "Linh Dương" },
        { seed: 9, name: "Cẩm Nhung" },
        { seed: 10, name: "Ngân Hà Trần" }
      ]
    },
    {
      id: "D",
      court: 4,
      nameVi: "Bảng D",
      nameDe: "Gruppe D",
      color: "#7C3AED",
      players: [
        { seed: 1, name: "Nguyễn Hoàng Long" },
        { seed: 2, name: "Trần Đức Phong" },
        { seed: 3, name: "Vũ Hoàng Sơn" },
        { seed: 4, name: "Nguyễn Anh Vân" },
        { seed: 5, name: "Hùng Anh Nguyễn" },
        { seed: 6, name: "Hoàng (GNS)" },
        { seed: 7, name: "Nam Sơn (Sovo)" },
        { seed: 8, name: "Herbert Fix" },
        { seed: 9, name: "Jenny Quỳnh" },
        { seed: 10, name: "Anna Goldman" }
      ]
    }
  ],
  matches: [
    // ===== COURT 1 – GRUPPE A (15 matches) =====
    { id: 1, start: "10:30", end: "10:45", court: 1, phase: "Vorrunde", group: "A", team1: ["Đức Duy Vũ", "Hồng Trí Vương"], team2: ["Bùi Minh Nghĩa", "Kathrin Elges"] },
    { id: 5, start: "10:45", end: "11:00", court: 1, phase: "Vorrunde", group: "A", team1: ["Michael Gutsch", "Bùi Tấn Tài"], team2: ["Hoàng Phương (MLTravel)", "Minh Hương Phạm"] },
    { id: 9, start: "11:00", end: "11:15", court: 1, phase: "Vorrunde", group: "A", team1: ["Bùi Minh Nghĩa", "Phú Đức Nguyễn"], team2: ["Hồng Trí Vương", "Đinh Tuyết Nhung"] },
    { id: 13, start: "11:15", end: "11:30", court: 1, phase: "Vorrunde", group: "A", team1: ["Michael Gutsch", "Minh Hương Phạm"], team2: ["Hoàng Phương (MLTravel)", "Bùi Tấn Tài"] },
    { id: 17, start: "11:30", end: "11:45", court: 1, phase: "Vorrunde", group: "A", team1: ["Hồng Trí Vương", "Phú Đức Nguyễn"], team2: ["Kathrin Elges", "Đinh Tuyết Nhung"] },
    { id: 21, start: "11:45", end: "12:00", court: 1, phase: "Vorrunde", group: "A", team1: ["Đức Duy Vũ", "Michael Gutsch"], team2: ["Bùi Minh Nghĩa", "Hoàng Phương (MLTravel)"] },
    { id: 25, start: "12:00", end: "12:15", court: 1, phase: "Vorrunde", group: "A", team1: ["Bùi Tấn Tài", "Phú Đức Nguyễn"], team2: ["Đinh Tuyết Nhung", "Minh Hương Phạm"] },
    { id: 29, start: "12:15", end: "12:30", court: 1, phase: "Vorrunde", group: "A", team1: ["Bùi Minh Nghĩa", "Michael Gutsch"], team2: ["Kathrin Elges", "Hoàng Phương (MLTravel)"] },
    { id: 33, start: "12:30", end: "12:45", court: 1, phase: "Vorrunde", group: "A", team1: ["Đức Duy Vũ", "Bùi Tấn Tài"], team2: ["Hồng Trí Vương", "Minh Hương Phạm"] },
    { id: 37, start: "12:45", end: "13:00", court: 1, phase: "Vorrunde", group: "A", team1: ["Bùi Minh Nghĩa", "Đinh Tuyết Nhung"], team2: ["Kathrin Elges", "Phú Đức Nguyễn"] },
    { id: 41, start: "13:00", end: "13:15", court: 1, phase: "Vorrunde", group: "A", team1: ["Đức Duy Vũ", "Hoàng Phương (MLTravel)"], team2: ["Michael Gutsch", "Hồng Trí Vương"] },
    { id: 45, start: "13:15", end: "13:30", court: 1, phase: "Vorrunde", group: "A", team1: ["Bùi Minh Nghĩa", "Minh Hương Phạm"], team2: ["Kathrin Elges", "Bùi Tấn Tài"] },
    { id: 49, start: "13:30", end: "13:45", court: 1, phase: "Vorrunde", group: "A", team1: ["Đức Duy Vũ", "Phú Đức Nguyễn"], team2: ["Hoàng Phương (MLTravel)", "Đinh Tuyết Nhung"] },
    { id: 53, start: "13:45", end: "14:00", court: 1, phase: "Vorrunde", group: "A", team1: ["Hồng Trí Vương", "Bùi Tấn Tài"], team2: ["Kathrin Elges", "Minh Hương Phạm"] },
    { id: 57, start: "14:00", end: "14:15", court: 1, phase: "Vorrunde", group: "A", team1: ["Đức Duy Vũ", "Đinh Tuyết Nhung"], team2: ["Michael Gutsch", "Phú Đức Nguyễn"] },

    // ===== COURT 2 – GRUPPE B (15 matches) =====
    { id: 2, start: "10:30", end: "10:45", court: 2, phase: "Vorrunde", group: "B", team1: ["Edi Vũ", "Bùi Sơn Tùng"], team2: ["Martin", "Quỳnh Hương Nguyễn"] },
    { id: 6, start: "10:45", end: "11:00", court: 2, phase: "Vorrunde", group: "B", team1: ["a Lân (Viettin)", "Ngô Đàm Linh"], team2: ["Tùng (Sovo)", "Kim Phụng Nguyễn"] },
    { id: 10, start: "11:00", end: "11:15", court: 2, phase: "Vorrunde", group: "B", team1: ["Martin", "Pinky Nguyễn"], team2: ["Bùi Sơn Tùng", "Mai Anh Nguyễn"] },
    { id: 14, start: "11:15", end: "11:30", court: 2, phase: "Vorrunde", group: "B", team1: ["a Lân (Viettin)", "Kim Phụng Nguyễn"], team2: ["Tùng (Sovo)", "Ngô Đàm Linh"] },
    { id: 18, start: "11:30", end: "11:45", court: 2, phase: "Vorrunde", group: "B", team1: ["Bùi Sơn Tùng", "Pinky Nguyễn"], team2: ["Quỳnh Hương Nguyễn", "Mai Anh Nguyễn"] },
    { id: 22, start: "11:45", end: "12:00", court: 2, phase: "Vorrunde", group: "B", team1: ["Edi Vũ", "a Lân (Viettin)"], team2: ["Martin", "Tùng (Sovo)"] },
    { id: 26, start: "12:00", end: "12:15", court: 2, phase: "Vorrunde", group: "B", team1: ["Ngô Đàm Linh", "Pinky Nguyễn"], team2: ["Mai Anh Nguyễn", "Kim Phụng Nguyễn"] },
    { id: 30, start: "12:15", end: "12:30", court: 2, phase: "Vorrunde", group: "B", team1: ["Martin", "a Lân (Viettin)"], team2: ["Quỳnh Hương Nguyễn", "Tùng (Sovo)"] },
    { id: 34, start: "12:30", end: "12:45", court: 2, phase: "Vorrunde", group: "B", team1: ["Edi Vũ", "Ngô Đàm Linh"], team2: ["Bùi Sơn Tùng", "Kim Phụng Nguyễn"] },
    { id: 38, start: "12:45", end: "13:00", court: 2, phase: "Vorrunde", group: "B", team1: ["Martin", "Mai Anh Nguyễn"], team2: ["Quỳnh Hương Nguyễn", "Pinky Nguyễn"] },
    { id: 42, start: "13:00", end: "13:15", court: 2, phase: "Vorrunde", group: "B", team1: ["Edi Vũ", "Tùng (Sovo)"], team2: ["a Lân (Viettin)", "Bùi Sơn Tùng"] },
    { id: 46, start: "13:15", end: "13:30", court: 2, phase: "Vorrunde", group: "B", team1: ["Martin", "Kim Phụng Nguyễn"], team2: ["Quỳnh Hương Nguyễn", "Ngô Đàm Linh"] },
    { id: 50, start: "13:30", end: "13:45", court: 2, phase: "Vorrunde", group: "B", team1: ["Edi Vũ", "Pinky Nguyễn"], team2: ["Tùng (Sovo)", "Mai Anh Nguyễn"] },
    { id: 54, start: "13:45", end: "14:00", court: 2, phase: "Vorrunde", group: "B", team1: ["Bùi Sơn Tùng", "Ngô Đàm Linh"], team2: ["Quỳnh Hương Nguyễn", "Kim Phụng Nguyễn"] },
    { id: 58, start: "14:00", end: "14:15", court: 2, phase: "Vorrunde", group: "B", team1: ["Edi Vũ", "Mai Anh Nguyễn"], team2: ["a Lân (Viettin)", "Pinky Nguyễn"] },

    // ===== COURT 3 – GRUPPE C (15 matches) =====
    { id: 3, start: "10:30", end: "10:45", court: 3, phase: "Vorrunde", group: "C", team1: ["Patrick", "Panda"], team2: ["Hải Long", "Elisa Phạm"] },
    { id: 7, start: "10:45", end: "11:00", court: 3, phase: "Vorrunde", group: "C", team1: ["Đức Hải", "Jakub"], team2: ["Cẩm Nhung", "Ngân Hà Trần"] },
    { id: 11, start: "11:00", end: "11:15", court: 3, phase: "Vorrunde", group: "C", team1: ["Hải Long", "Linh Dương"], team2: ["Panda", "Gretel"] },
    { id: 15, start: "11:15", end: "11:30", court: 3, phase: "Vorrunde", group: "C", team1: ["Đức Hải", "Ngân Hà Trần"], team2: ["Cẩm Nhung", "Jakub"] },
    { id: 19, start: "11:30", end: "11:45", court: 3, phase: "Vorrunde", group: "C", team1: ["Panda", "Linh Dương"], team2: ["Elisa Phạm", "Gretel"] },
    { id: 23, start: "11:45", end: "12:00", court: 3, phase: "Vorrunde", group: "C", team1: ["Patrick", "Đức Hải"], team2: ["Hải Long", "Cẩm Nhung"] },
    { id: 27, start: "12:00", end: "12:15", court: 3, phase: "Vorrunde", group: "C", team1: ["Jakub", "Linh Dương"], team2: ["Gretel", "Ngân Hà Trần"] },
    { id: 31, start: "12:15", end: "12:30", court: 3, phase: "Vorrunde", group: "C", team1: ["Hải Long", "Đức Hải"], team2: ["Elisa Phạm", "Cẩm Nhung"] },
    { id: 35, start: "12:30", end: "12:45", court: 3, phase: "Vorrunde", group: "C", team1: ["Patrick", "Jakub"], team2: ["Panda", "Ngân Hà Trần"] },
    { id: 39, start: "12:45", end: "13:00", court: 3, phase: "Vorrunde", group: "C", team1: ["Hải Long", "Gretel"], team2: ["Elisa Phạm", "Linh Dương"] },
    { id: 43, start: "13:00", end: "13:15", court: 3, phase: "Vorrunde", group: "C", team1: ["Patrick", "Cẩm Nhung"], team2: ["Đức Hải", "Panda"] },
    { id: 47, start: "13:15", end: "13:30", court: 3, phase: "Vorrunde", group: "C", team1: ["Hải Long", "Ngân Hà Trần"], team2: ["Elisa Phạm", "Jakub"] },
    { id: 51, start: "13:30", end: "13:45", court: 3, phase: "Vorrunde", group: "C", team1: ["Patrick", "Linh Dương"], team2: ["Cẩm Nhung", "Gretel"] },
    { id: 55, start: "13:45", end: "14:00", court: 3, phase: "Vorrunde", group: "C", team1: ["Panda", "Jakub"], team2: ["Elisa Phạm", "Ngân Hà Trần"] },
    { id: 59, start: "14:00", end: "14:15", court: 3, phase: "Vorrunde", group: "C", team1: ["Patrick", "Gretel"], team2: ["Đức Hải", "Linh Dương"] },

    // ===== COURT 4 – GRUPPE D (15 matches) =====
    { id: 4, start: "10:30", end: "10:45", court: 4, phase: "Vorrunde", group: "D", team1: ["Nam Sơn (Sovo)", "Hoàng (GNS)"], team2: ["Nguyễn Hoàng Long", "Jenny Quỳnh"] },
    { id: 8, start: "10:45", end: "11:00", court: 4, phase: "Vorrunde", group: "D", team1: ["Hùng Anh Nguyễn", "Vũ Hoàng Sơn"], team2: ["Herbert Fix", "Anna Goldman"] },
    { id: 12, start: "11:00", end: "11:15", court: 4, phase: "Vorrunde", group: "D", team1: ["Nguyễn Hoàng Long", "Nguyễn Anh Vân"], team2: ["Hoàng (GNS)", "Trần Đức Phong"] },
    { id: 16, start: "11:15", end: "11:30", court: 4, phase: "Vorrunde", group: "D", team1: ["Hùng Anh Nguyễn", "Anna Goldman"], team2: ["Herbert Fix", "Vũ Hoàng Sơn"] },
    { id: 20, start: "11:30", end: "11:45", court: 4, phase: "Vorrunde", group: "D", team1: ["Hoàng (GNS)", "Nguyễn Anh Vân"], team2: ["Jenny Quỳnh", "Trần Đức Phong"] },
    { id: 24, start: "11:45", end: "12:00", court: 4, phase: "Vorrunde", group: "D", team1: ["Nam Sơn (Sovo)", "Hùng Anh Nguyễn"], team2: ["Nguyễn Hoàng Long", "Herbert Fix"] },
    { id: 28, start: "12:00", end: "12:15", court: 4, phase: "Vorrunde", group: "D", team1: ["Vũ Hoàng Sơn", "Nguyễn Anh Vân"], team2: ["Trần Đức Phong", "Anna Goldman"] },
    { id: 32, start: "12:15", end: "12:30", court: 4, phase: "Vorrunde", group: "D", team1: ["Nguyễn Hoàng Long", "Hùng Anh Nguyễn"], team2: ["Jenny Quỳnh", "Herbert Fix"] },
    { id: 36, start: "12:30", end: "12:45", court: 4, phase: "Vorrunde", group: "D", team1: ["Nam Sơn (Sovo)", "Vũ Hoàng Sơn"], team2: ["Hoàng (GNS)", "Anna Goldman"] },
    { id: 40, start: "12:45", end: "13:00", court: 4, phase: "Vorrunde", group: "D", team1: ["Nguyễn Hoàng Long", "Trần Đức Phong"], team2: ["Jenny Quỳnh", "Nguyễn Anh Vân"] },
    { id: 44, start: "13:00", end: "13:15", court: 4, phase: "Vorrunde", group: "D", team1: ["Nam Sơn (Sovo)", "Herbert Fix"], team2: ["Hùng Anh Nguyễn", "Hoàng (GNS)"] },
    { id: 48, start: "13:15", end: "13:30", court: 4, phase: "Vorrunde", group: "D", team1: ["Nguyễn Hoàng Long", "Anna Goldman"], team2: ["Jenny Quỳnh", "Vũ Hoàng Sơn"] },
    { id: 52, start: "13:30", end: "13:45", court: 4, phase: "Vorrunde", group: "D", team1: ["Nam Sơn (Sovo)", "Nguyễn Anh Vân"], team2: ["Herbert Fix", "Trần Đức Phong"] },
    { id: 56, start: "13:45", end: "14:00", court: 4, phase: "Vorrunde", group: "D", team1: ["Hoàng (GNS)", "Vũ Hoàng Sơn"], team2: ["Jenny Quỳnh", "Anna Goldman"] },
    { id: 60, start: "14:00", end: "14:15", court: 4, phase: "Vorrunde", group: "D", team1: ["Nam Sơn (Sovo)", "Trần Đức Phong"], team2: ["Hùng Anh Nguyễn", "Nguyễn Anh Vân"] }
  ]
};
