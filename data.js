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
    qualifyCount: 8,
    allowDraws: false,
    defaultTargetPoints: 11,
    vorrundeTarget: 11,
    vorrundeMax: 15,
    vorrundeWinBy: 2,
    finalTarget: 15,
    finalMax: 21,
    finalWinBy: 2,
    finalSeedingMode: "overall",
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
        { seed: 1, name: "Bui Tan Tai" },
        { seed: 2, name: "Hong Tri Vuong" },
        { seed: 3, name: "Bui Minh Nghia" },
        { seed: 4, name: "Kathrin Elges" },
        { seed: 5, name: "Michael Gutsch" },
        { seed: 6, name: "Đinh Tuyết Nhung" },
        { seed: 7, name: "Đức Duy Vũ" },
        { seed: 8, name: "Hoang Phuong MLtravel" },
        { seed: 9, name: "Phu Duc Nguyen" },
        { seed: 10, name: "Minh Huong Pham" }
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
        { seed: 2, name: "Pinky nguyen" },
        { seed: 3, name: "a Lan Viettin" },
        { seed: 4, name: "Martin" },
        { seed: 5, name: "Tùng Sovo" },
        { seed: 6, name: "Edi Vu" },
        { seed: 7, name: "Bui Son Tung" },
        { seed: 8, name: "Mai Anh Nguyen" },
        { seed: 9, name: "Quynh Huong Nguyen" },
        { seed: 10, name: "Kim Phung Nguyen" }
      ]
    },
    {
      id: "C",
      court: 3,
      nameVi: "Bảng C",
      nameDe: "Gruppe C",
      color: "#D97706",
      players: [
        { seed: 1, name: "Duc Hai" },
        { seed: 2, name: "Panda" },
        { seed: 3, name: "Elisa Pham" },
        { seed: 4, name: "Patrick" },
        { seed: 5, name: "Gretel" },
        { seed: 6, name: "Jakub" },
        { seed: 7, name: "Hai Long" },
        { seed: 8, name: "Linh Dương" },
        { seed: 9, name: "Cam Nhung" },
        { seed: 10, name: "Ngan Ha Tran" }
      ]
    },
    {
      id: "D",
      court: 4,
      nameVi: "Bảng D",
      nameDe: "Gruppe D",
      color: "#7C3AED",
      players: [
        { seed: 1, name: "nguyên hoang long" },
        { seed: 2, name: "Tran Duc Phong" },
        { seed: 3, name: "Vũ Hoàng Sơn" },
        { seed: 4, name: "Nguyễn Anh Vân" },
        { seed: 5, name: "Hung Anh Nguyen" },
        { seed: 6, name: "Hoang GNS" },
        { seed: 7, name: "Nam Son sovo" },
        { seed: 8, name: "Herbert Fix" },
        { seed: 9, name: "Jenny Quynh" },
        { seed: 10, name: "Anna Goldman" }
      ]
    }
  ],
  matches: [
    // ===== COURT 1 – GRUPPE A (15 matches) =====
    { id: 1, start: "10:30", end: "10:45", court: 1, phase: "Vorrunde", group: "A", team1: ["Đức Duy Vũ", "Hong Tri Vuong"], team2: ["Bui Minh Nghia", "Kathrin Elges"] },
    { id: 5, start: "10:45", end: "11:00", court: 1, phase: "Vorrunde", group: "A", team1: ["Michael Gutsch", "Bui Tan Tai"], team2: ["Hoang Phuong MLtravel", "Minh Huong Pham"] },
    { id: 9, start: "11:00", end: "11:15", court: 1, phase: "Vorrunde", group: "A", team1: ["Bui Minh Nghia", "Phu Duc Nguyen"], team2: ["Hong Tri Vuong", "Đinh Tuyết Nhung"] },
    { id: 13, start: "11:15", end: "11:30", court: 1, phase: "Vorrunde", group: "A", team1: ["Michael Gutsch", "Minh Huong Pham"], team2: ["Hoang Phuong MLtravel", "Bui Tan Tai"] },
    { id: 17, start: "11:30", end: "11:45", court: 1, phase: "Vorrunde", group: "A", team1: ["Hong Tri Vuong", "Phu Duc Nguyen"], team2: ["Kathrin Elges", "Đinh Tuyết Nhung"] },
    { id: 21, start: "11:45", end: "12:00", court: 1, phase: "Vorrunde", group: "A", team1: ["Đức Duy Vũ", "Michael Gutsch"], team2: ["Bui Minh Nghia", "Hoang Phuong MLtravel"] },
    { id: 25, start: "12:00", end: "12:15", court: 1, phase: "Vorrunde", group: "A", team1: ["Bui Tan Tai", "Phu Duc Nguyen"], team2: ["Đinh Tuyết Nhung", "Minh Huong Pham"] },
    { id: 29, start: "12:15", end: "12:30", court: 1, phase: "Vorrunde", group: "A", team1: ["Bui Minh Nghia", "Michael Gutsch"], team2: ["Kathrin Elges", "Hoang Phuong MLtravel"] },
    { id: 33, start: "12:30", end: "12:45", court: 1, phase: "Vorrunde", group: "A", team1: ["Đức Duy Vũ", "Bui Tan Tai"], team2: ["Hong Tri Vuong", "Minh Huong Pham"] },
    { id: 37, start: "12:45", end: "13:00", court: 1, phase: "Vorrunde", group: "A", team1: ["Bui Minh Nghia", "Đinh Tuyết Nhung"], team2: ["Kathrin Elges", "Phu Duc Nguyen"] },
    { id: 41, start: "13:00", end: "13:15", court: 1, phase: "Vorrunde", group: "A", team1: ["Đức Duy Vũ", "Hoang Phuong MLtravel"], team2: ["Michael Gutsch", "Hong Tri Vuong"] },
    { id: 45, start: "13:15", end: "13:30", court: 1, phase: "Vorrunde", group: "A", team1: ["Bui Minh Nghia", "Minh Huong Pham"], team2: ["Kathrin Elges", "Bui Tan Tai"] },
    { id: 49, start: "13:30", end: "13:45", court: 1, phase: "Vorrunde", group: "A", team1: ["Đức Duy Vũ", "Phu Duc Nguyen"], team2: ["Hoang Phuong MLtravel", "Đinh Tuyết Nhung"] },
    { id: 53, start: "13:45", end: "14:00", court: 1, phase: "Vorrunde", group: "A", team1: ["Hong Tri Vuong", "Bui Tan Tai"], team2: ["Kathrin Elges", "Minh Huong Pham"] },
    { id: 57, start: "14:00", end: "14:15", court: 1, phase: "Vorrunde", group: "A", team1: ["Đức Duy Vũ", "Đinh Tuyết Nhung"], team2: ["Michael Gutsch", "Phu Duc Nguyen"] },

    // ===== COURT 2 – GRUPPE B (15 matches) =====
    { id: 2, start: "10:30", end: "10:45", court: 2, phase: "Vorrunde", group: "B", team1: ["Edi Vu", "Bui Son Tung"], team2: ["Martin", "Quynh Huong Nguyen"] },
    { id: 6, start: "10:45", end: "11:00", court: 2, phase: "Vorrunde", group: "B", team1: ["a Lan Viettin", "Ngô Đàm Linh"], team2: ["Tùng Sovo", "Kim Phung Nguyen"] },
    { id: 10, start: "11:00", end: "11:15", court: 2, phase: "Vorrunde", group: "B", team1: ["Martin", "Pinky nguyen"], team2: ["Bui Son Tung", "Mai Anh Nguyen"] },
    { id: 14, start: "11:15", end: "11:30", court: 2, phase: "Vorrunde", group: "B", team1: ["a Lan Viettin", "Kim Phung Nguyen"], team2: ["Tùng Sovo", "Ngô Đàm Linh"] },
    { id: 18, start: "11:30", end: "11:45", court: 2, phase: "Vorrunde", group: "B", team1: ["Bui Son Tung", "Pinky nguyen"], team2: ["Quynh Huong Nguyen", "Mai Anh Nguyen"] },
    { id: 22, start: "11:45", end: "12:00", court: 2, phase: "Vorrunde", group: "B", team1: ["Edi Vu", "a Lan Viettin"], team2: ["Martin", "Tùng Sovo"] },
    { id: 26, start: "12:00", end: "12:15", court: 2, phase: "Vorrunde", group: "B", team1: ["Ngô Đàm Linh", "Pinky nguyen"], team2: ["Mai Anh Nguyen", "Kim Phung Nguyen"] },
    { id: 30, start: "12:15", end: "12:30", court: 2, phase: "Vorrunde", group: "B", team1: ["Martin", "a Lan Viettin"], team2: ["Quynh Huong Nguyen", "Tùng Sovo"] },
    { id: 34, start: "12:30", end: "12:45", court: 2, phase: "Vorrunde", group: "B", team1: ["Edi Vu", "Ngô Đàm Linh"], team2: ["Bui Son Tung", "Kim Phung Nguyen"] },
    { id: 38, start: "12:45", end: "13:00", court: 2, phase: "Vorrunde", group: "B", team1: ["Martin", "Mai Anh Nguyen"], team2: ["Quynh Huong Nguyen", "Pinky nguyen"] },
    { id: 42, start: "13:00", end: "13:15", court: 2, phase: "Vorrunde", group: "B", team1: ["Edi Vu", "Tùng Sovo"], team2: ["a Lan Viettin", "Bui Son Tung"] },
    { id: 46, start: "13:15", end: "13:30", court: 2, phase: "Vorrunde", group: "B", team1: ["Martin", "Kim Phung Nguyen"], team2: ["Quynh Huong Nguyen", "Ngô Đàm Linh"] },
    { id: 50, start: "13:30", end: "13:45", court: 2, phase: "Vorrunde", group: "B", team1: ["Edi Vu", "Pinky nguyen"], team2: ["Tùng Sovo", "Mai Anh Nguyen"] },
    { id: 54, start: "13:45", end: "14:00", court: 2, phase: "Vorrunde", group: "B", team1: ["Bui Son Tung", "Ngô Đàm Linh"], team2: ["Quynh Huong Nguyen", "Kim Phung Nguyen"] },
    { id: 58, start: "14:00", end: "14:15", court: 2, phase: "Vorrunde", group: "B", team1: ["Edi Vu", "Mai Anh Nguyen"], team2: ["a Lan Viettin", "Pinky nguyen"] },

    // ===== COURT 3 – GRUPPE C (15 matches) =====
    { id: 3, start: "10:30", end: "10:45", court: 3, phase: "Vorrunde", group: "C", team1: ["Patrick", "Panda"], team2: ["Hai Long", "Elisa Pham"] },
    { id: 7, start: "10:45", end: "11:00", court: 3, phase: "Vorrunde", group: "C", team1: ["Duc Hai", "Jakub"], team2: ["Cam Nhung", "Ngan Ha Tran"] },
    { id: 11, start: "11:00", end: "11:15", court: 3, phase: "Vorrunde", group: "C", team1: ["Hai Long", "Linh Dương"], team2: ["Panda", "Gretel"] },
    { id: 15, start: "11:15", end: "11:30", court: 3, phase: "Vorrunde", group: "C", team1: ["Duc Hai", "Ngan Ha Tran"], team2: ["Cam Nhung", "Jakub"] },
    { id: 19, start: "11:30", end: "11:45", court: 3, phase: "Vorrunde", group: "C", team1: ["Panda", "Linh Dương"], team2: ["Elisa Pham", "Gretel"] },
    { id: 23, start: "11:45", end: "12:00", court: 3, phase: "Vorrunde", group: "C", team1: ["Patrick", "Duc Hai"], team2: ["Hai Long", "Cam Nhung"] },
    { id: 27, start: "12:00", end: "12:15", court: 3, phase: "Vorrunde", group: "C", team1: ["Jakub", "Linh Dương"], team2: ["Gretel", "Ngan Ha Tran"] },
    { id: 31, start: "12:15", end: "12:30", court: 3, phase: "Vorrunde", group: "C", team1: ["Hai Long", "Duc Hai"], team2: ["Elisa Pham", "Cam Nhung"] },
    { id: 35, start: "12:30", end: "12:45", court: 3, phase: "Vorrunde", group: "C", team1: ["Patrick", "Jakub"], team2: ["Panda", "Ngan Ha Tran"] },
    { id: 39, start: "12:45", end: "13:00", court: 3, phase: "Vorrunde", group: "C", team1: ["Hai Long", "Gretel"], team2: ["Elisa Pham", "Linh Dương"] },
    { id: 43, start: "13:00", end: "13:15", court: 3, phase: "Vorrunde", group: "C", team1: ["Patrick", "Cam Nhung"], team2: ["Duc Hai", "Panda"] },
    { id: 47, start: "13:15", end: "13:30", court: 3, phase: "Vorrunde", group: "C", team1: ["Hai Long", "Ngan Ha Tran"], team2: ["Elisa Pham", "Jakub"] },
    { id: 51, start: "13:30", end: "13:45", court: 3, phase: "Vorrunde", group: "C", team1: ["Patrick", "Linh Dương"], team2: ["Cam Nhung", "Gretel"] },
    { id: 55, start: "13:45", end: "14:00", court: 3, phase: "Vorrunde", group: "C", team1: ["Panda", "Jakub"], team2: ["Elisa Pham", "Ngan Ha Tran"] },
    { id: 59, start: "14:00", end: "14:15", court: 3, phase: "Vorrunde", group: "C", team1: ["Patrick", "Gretel"], team2: ["Duc Hai", "Linh Dương"] },

    // ===== COURT 4 – GRUPPE D (15 matches) =====
    { id: 4, start: "10:30", end: "10:45", court: 4, phase: "Vorrunde", group: "D", team1: ["Nam Son sovo", "Hoang GNS"], team2: ["nguyên hoang long", "Jenny Quynh"] },
    { id: 8, start: "10:45", end: "11:00", court: 4, phase: "Vorrunde", group: "D", team1: ["Hung Anh Nguyen", "Vũ Hoàng Sơn"], team2: ["Herbert Fix", "Anna Goldman"] },
    { id: 12, start: "11:00", end: "11:15", court: 4, phase: "Vorrunde", group: "D", team1: ["nguyên hoang long", "Nguyễn Anh Vân"], team2: ["Hoang GNS", "Tran Duc Phong"] },
    { id: 16, start: "11:15", end: "11:30", court: 4, phase: "Vorrunde", group: "D", team1: ["Hung Anh Nguyen", "Anna Goldman"], team2: ["Herbert Fix", "Vũ Hoàng Sơn"] },
    { id: 20, start: "11:30", end: "11:45", court: 4, phase: "Vorrunde", group: "D", team1: ["Hoang GNS", "Nguyễn Anh Vân"], team2: ["Jenny Quynh", "Tran Duc Phong"] },
    { id: 24, start: "11:45", end: "12:00", court: 4, phase: "Vorrunde", group: "D", team1: ["Nam Son sovo", "Hung Anh Nguyen"], team2: ["nguyên hoang long", "Herbert Fix"] },
    { id: 28, start: "12:00", end: "12:15", court: 4, phase: "Vorrunde", group: "D", team1: ["Vũ Hoàng Sơn", "Nguyễn Anh Vân"], team2: ["Tran Duc Phong", "Anna Goldman"] },
    { id: 32, start: "12:15", end: "12:30", court: 4, phase: "Vorrunde", group: "D", team1: ["nguyên hoang long", "Hung Anh Nguyen"], team2: ["Jenny Quynh", "Herbert Fix"] },
    { id: 36, start: "12:30", end: "12:45", court: 4, phase: "Vorrunde", group: "D", team1: ["Nam Son sovo", "Vũ Hoàng Sơn"], team2: ["Hoang GNS", "Anna Goldman"] },
    { id: 40, start: "12:45", end: "13:00", court: 4, phase: "Vorrunde", group: "D", team1: ["nguyên hoang long", "Tran Duc Phong"], team2: ["Jenny Quynh", "Nguyễn Anh Vân"] },
    { id: 44, start: "13:00", end: "13:15", court: 4, phase: "Vorrunde", group: "D", team1: ["Nam Son sovo", "Herbert Fix"], team2: ["Hung Anh Nguyen", "Hoang GNS"] },
    { id: 48, start: "13:15", end: "13:30", court: 4, phase: "Vorrunde", group: "D", team1: ["nguyên hoang long", "Anna Goldman"], team2: ["Jenny Quynh", "Vũ Hoàng Sơn"] },
    { id: 52, start: "13:30", end: "13:45", court: 4, phase: "Vorrunde", group: "D", team1: ["Nam Son sovo", "Nguyễn Anh Vân"], team2: ["Herbert Fix", "Tran Duc Phong"] },
    { id: 56, start: "13:45", end: "14:00", court: 4, phase: "Vorrunde", group: "D", team1: ["Hoang GNS", "Vũ Hoàng Sơn"], team2: ["Jenny Quynh", "Anna Goldman"] },
    { id: 60, start: "14:00", end: "14:15", court: 4, phase: "Vorrunde", group: "D", team1: ["Nam Son sovo", "Tran Duc Phong"], team2: ["Hung Anh Nguyen", "Nguyễn Anh Vân"] }
  ]
};
