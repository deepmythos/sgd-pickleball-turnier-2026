(() => {
  "use strict";

  const STORAGE_KEY = "pb_turnier_2026_state_v1";
  const REMOTE_STATE_URL = "/api/state";
  const REMOTE_AUTH_URL = "/api/auth";
  const SYNC_POLL_MS = 3000;
  const SEED = window.PICKLEBALL_SEED_DATA;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function stripCredentialFields(obj) {
    if (!obj || typeof obj !== "object") return obj;
    const copy = clone(obj);
    delete copy.pwHash;
    delete copy.superPwHash;
    return copy;
  }

  const ICONS = {
    lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`,
    unlock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9-1"></path></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`,
    chevronRight: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`
  };

  // ============================================
  // I18N (VI / DE) — Concise, zero fluff
  // ============================================
  const I18N = {
    vi: {
      // Short bottom-nav & mobile labels
      navHome: "Tổng quan",
      navPlan: "Lịch đấu",
      navTable: "BXH",
      navFinal: "Chung kết",
      navPlayer: "VĐV",
      navAdmin: "Quản trị",
      print: "In ngay",
      printStudioTitle: "In báo cáo",
      prCourtSheets: "Phiếu lịch thi đấu theo từng sân (4 trang A4)",
      prCourtSheetsSub: "Tên VĐV đầy đủ, kèm ô ghi điểm",
      prMatrix: "Lịch tổng hợp 4 sân (Ma trận)",
      prMatrixSub: "15 lượt giờ × 4 sân",
      prStandings: "Bảng xếp hạng 4 bảng (A–D)",
      prStandingsSub: "Đủ 9 cột, không cắt chữ",
      prOverall: "Bảng xếp hạng tổng (40 VĐV)",
      prOverallSub: "Đánh dấu suất Gold & Silber",
      prFinals: "Vòng chung kết (Gold & Silber)",
      prFinalsSub: "Đội hình hạt đối xứng & nhánh đấu (Gold 16 · Silber 24)",
      prOrientation: "Hướng giấy A4",
      prLandscape: "Ngang (Landscape)",
      prPortrait: "Dọc (Portrait)",
      prBlankBoxes: "Ô ghi điểm tay",
      prDownloadHtml: "Tải HTML",
      prPreview: "Xem trước",
      prSelectOne: "Chọn ít nhất 1 mục để in",
      prClose: "Đóng",
      prGeneratedAt: "Xuất lúc",
      tabOverview: "Tổng quan",
      tabSchedule: "Lịch thi đấu",
      tabStandings: "Bảng xếp hạng",
      tabFinals: "Chung kết",
      tabPlayers: "Vận động viên",
      tabAdmin: "Quản trị",
      kicker: "Vòng bảng",
      statCompleted: "Hoàn thành",
      statRemaining: "Còn lại",
      statLive: "Đang đấu",
      statPlayers: "VĐV",
      progressLabel: "Tiến độ",
      btnViewSchedule: "Lịch thi đấu",
      btnViewStandings: "Bảng xếp hạng",
      liveCourtsTitle: "4 sân thi đấu",
      currentLive: "Đang thi đấu",
      nextMatch: "Kế tiếp",
      justFinished: "Vừa xong",
      lastResult: "Gần nhất",
      allDoneCourt: "Hoàn thành tất cả",
      openCourtSchedule: "Xem lịch sân",
      leadersTitle: "Dẫn đầu bảng",
      seeAllStandings: "Xem tất cả",
      group: "Bảng",
      court: "Sân",
      all: "Tất cả",
      statusScheduled: "Chưa đấu",
      statusLive: "Đang đấu",
      statusFinal: "Xong",
      searchPlayerPh: "Tìm VĐV hoặc trận",
      allTimes: "Mọi giờ",
      viewMatrix: "Bảng trực quan",
      viewTimeline: "Theo giờ",
      viewByCourt: "Theo sân",
      recordScore: "Ghi điểm",
      editScore: "Sửa điểm",
      roundLabel: "Lượt",
      slotHeader: "Giờ",
      noMatchesFound: "Không có trận phù hợp",
      colRank: "#",
      colPlayer: "VĐV",
      colPlayed: "Tr.",
      colPts: "Điểm",
      colPF: "Ghi",
      colPA: "Thua",
      colDiff: "+/-",
      colForm: "PĐ",
      colQual: "TT",
      provisional: "Tạm tính",
      qualified: "Đi tiếp",
      inZone: "Top",
      eliminated: "Dừng",
      team1: "Đội 1",
      team2: "Đội 2",
      matchNote: "Ghi chú",
      clearScore: "Xóa điểm",
      cancel: "Hủy",
      saveResult: "Lưu",
      confirm: "Xác nhận",
      pwLabel: "Mật khẩu",
      unlock: "Đăng nhập",
      pwWrong: "Sai mật khẩu",
      pwTooManyAttempts: "Quá nhiều lần thử sai. Vui lòng thử lại sau.",
      pwNotConfigured: "Chưa cấu hình mật khẩu Admin trên máy chủ.",
      pwManagedByEnv: "Mật khẩu này đang do biến môi trường máy chủ quản lý.",
      authRequiresServer: "Đăng nhập Admin yêu cầu máy chủ API (/api/auth).",
      privacyLink: "Bảo mật",
      privacyTitle: "Thông báo bảo mật (Datenschutz)",
      close: "Đóng",
      scoreNeedBoth: "Nhập đủ 2 tỷ số hợp lệ",
      scoreNoDraw: "Không cho phép hòa",
      scoreRuleInvalid: "Quy tắc: tới {t} (+{w}), tối đa {m}",
      scoreIntOnly: "Chỉ nhập số nguyên ≥ 0",
      scoreBelowTarget: "Chưa đạt mốc {t} điểm",
      scoreOverMax: "Vượt quá tối đa {m} điểm",
      scoreNeedMargin: "Phải thắng cách {w} điểm",
      scoreExactMargin: "Sau {t} điểm chỉ hợp lệ khi cách đúng {w} điểm",
      scoreCapDeuce: "Chạm {m} chỉ hợp lệ khi đối thủ đạt {l1} hoặc {l2}",
      forfeitT1: "Bỏ cuộc Đ2",
      forfeitT2: "Bỏ cuộc Đ1",
      retireT1: "Chấn thương Đ1",
      retireT2: "Chấn thương Đ2",
      goldRound: "Gold",
      silverRound: "Silber",
      overallRanking: "BXH tổng",
      finalsTeamsTitle: "Đội hình",
      semifinalLabel: "Bán kết",
      quarterfinalLabel: "Tứ kết",
      round1Label: "Vòng loại",
      finalMatchLabel: "Chung kết",
      thirdPlaceLabel: "Tranh hạng 3",
      place1: "Hạng 1",
      place2: "Hạng 2",
      place3: "Hạng 3",
      tbd: "Chưa xác định",
      winnerOf: "Thắng",
      loserOf: "Thua",
      seedingModeLabel: "Phân bảng Finalrunde",
      seedingOverall: "BXH tổng (1–16 Gold, 17–40 Silber)",
      seedingByGroup: "Theo bảng (Top 4 mỗi bảng Gold, còn lại Silber)",
      vorrundeTargetLbl: "Vorrunde đích",
      vorrundeMaxLbl: "Vorrunde tối đa",
      finalTargetLbl: "Final đích",
      finalMaxLbl: "Final tối đa",
      strictScoringLabel: "Kiểm tra chặt luật điểm",
      ruleVorrundeShort: "Vorrunde: {t} (+2), max {m}",
      ruleFinalShort: "Final: {t} (+2), max {m}",
      qualGold: "Gold",
      qualSilver: "Silber",
      pairLabel: "Cặp",
      scoreSavedToast: "Đã lưu #{id} ({s1}–{s2})",
      scoreClearedToast: "Đã xóa điểm #{id}",
      undo: "Hoàn tác",
      undoneToast: "Đã hoàn tác",
      unlockedToast: "Đã bật Admin",
      lockedToast: "Đã đăng xuất",
      syncLoading: "Đang tải dữ liệu…",
      syncSaving: "Đang lưu…",
      syncSaved: "Đã lưu lên máy chủ",
      syncOffline: "Mất kết nối máy chủ — đang lưu tạm trên máy",
      syncAuthError: "Không lưu được: phiên Admin hết hiệu lực, hãy đăng nhập lại",
      syncConflict: "Dữ liệu vừa thay đổi từ thiết bị khác — đã tải bản mới nhất, anh vui lòng thao tác lại",
      syncRemoteUpdated: "Đã cập nhật dữ liệu mới từ máy chủ",
      winRate: "Tỷ lệ thắng",
      recordWDL: "T-H-B",
      personalSchedule: "Lịch thi đấu",
      withPartner: "Đồng đội",
      vsOpponents: "Đối thủ",
      adminSettingsTitle: "Thông tin giải",
      fieldTitle: "Tên giải",
      fieldDate: "Ngày",
      fieldTime: "Giờ",
      fieldLocation: "Địa điểm",
      saveInfo: "Lưu",
      adminRulesTitle: "Tính điểm",
      winPts: "Thắng",
      drawPts: "Hòa",
      lossPts: "Thua",
      qualTop: "Suất đi tiếp",
      targetPts: "Mốc điểm",
      allowDrawsLabel: "Cho phép hòa",
      saveRules: "Áp dụng",
      adminSecurityTitle: "Mật khẩu",
      changePwBtn: "Đổi mật khẩu",
      changePwTitle: "Đổi mật khẩu",
      pwTarget: "Tài khoản",
      oldPw: "Mật khẩu Admin chính",
      newPw: "Mật khẩu mới",
      confirmPw: "Xác nhận",
      updatePw: "Cập nhật",
      pwChangedToast: "Đã đổi mật khẩu",
      pwMismatch: "Xác nhận không khớp",
      pwTooShort: "Tối thiểu 8 ký tự",
      adminDataTitle: "Dữ liệu",
      exportJson: "Xuất JSON",
      importJson: "Nhập JSON",
      exportStandingsCsv: "BXH CSV",
      exportScheduleCsv: "Lịch CSV",
      resetScores: "Xóa tỷ số",
      resetAllSeed: "Khôi phục PDF gốc",
      resetConfirmMsg: "Xóa toàn bộ tỷ số đã nhập",
      resetSeedConfirmMsg: "Khôi phục toàn bộ 40 VĐV và 60 trận gốc từ PDF",
      resetDoneToast: "Đã đặt lại tỷ số",
      resetSeedDoneToast: "Đã khôi phục dữ liệu gốc",
      auditTitle: "Nhật ký",
      auditEmpty: "Trống",
      importSuccess: "Đã nhập JSON",
      importInvalid: "File JSON lỗi",
      infoSavedToast: "Đã lưu",
      rulesSavedToast: "Đã áp dụng",
      matchesCompletedLbl: "xong",
      resetFilters: "Xóa lọc",
      seedLabel: "Hạt giống",
      winShort: "T",
      drawShort: "H",
      lossShort: "B",
      addPlayer: "Thêm VĐV",
      editPlayer: "Sửa VĐV",
      deletePlayer: "Xóa",
      playerSaved: "Đã lưu VĐV",
      playerDeleted: "Đã xóa VĐV",
      playerDupName: "Tên đã tồn tại trong bảng",
      playerDeleteConfirm: "Xóa {name} và {n} trận liên quan",
      addMatch: "Thêm trận",
      editMatch: "Sửa trận",
      deleteMatch: "Xóa trận",
      startTime: "Bắt đầu",
      endTime: "Kết thúc",
      matchSaved: "Đã lưu trận #{id}",
      matchDeleted: "Đã xóa trận #{id}",
      matchDeleteConfirm: "Xóa trận #{id}",
      matchDupId: "ID trận đã tồn tại",
      matchNeedFour: "Chọn 4 VĐV khác nhau",
      matchSwappedToast: "Đã đổi chỗ #{a} ↔ #{b}",
      matchMovedToast: "Đã chuyển #{id} → Sân {c} ({t})",
      playerSwappedToast: "Đã đổi {a} ↔ {b}",
      playerDupInMatch: "VĐV bị trùng trong trận",
      hideFinalsTabLabel: "Ẩn tab Chung kết (bật lại trong Quản trị)",
      hideFinalsTabBtn: "Ẩn tab Chung kết",
      finalsTabHiddenToast: "Đã ẩn tab Chung kết",
      arrangeTeamsBtn: "Xếp đội",
      arrangeManualTag: "Xếp tay",
      arrangeModalTitle: "Xếp đội trận",
      arrangeTeamA: "Đội A",
      arrangeTeamB: "Đội B",
      arrangeNone: "— Trống —",
      arrangeAutoBtn: "Theo thể lệ",
      arrangeAutoToast: "Đã trả về theo thể lệ",
      arrangeSaveBtn: "Lưu",
      arrangeSameTeamErr: "Hai đội phải khác nhau",
      arrangeSavedToast: "Đã lưu cách xếp đội",
      arrangeResetBtn: "Xếp lại theo thể lệ",
      arrangeResetConfirm: "Xoá mọi xếp tay ở vòng Chung kết?",
      arrangeResetToast: "Đã xếp lại theo thể lệ",
      edit: "Sửa"
    },
    de: {
      // Short bottom-nav & mobile labels
      navHome: "Home",
      navPlan: "Plan",
      navTable: "Tabelle",
      navFinal: "Finale",
      navPlayer: "Spieler",
      navAdmin: "Admin",
      print: "Drucken",
      printStudioTitle: "Druckbericht",
      prCourtSheets: "Spielpläne je Court (4 A4-Seiten)",
      prCourtSheetsSub: "Volle Namen mit Ergebnisfeldern",
      prMatrix: "Übersicht 4 Courts (Matrix)",
      prMatrixSub: "15 Zeitslots × 4 Courts",
      prStandings: "Gruppentabellen (A–D)",
      prStandingsSub: "Alle 9 Spalten ohne Abschneiden",
      prOverall: "Gesamttabelle (40 Spieler)",
      prOverallSub: "Gold- und Silber-Plätze markiert",
      prFinals: "Finalrunde (Gold & Silber)",
      prFinalsSub: "Paarungen & Baum (Gold 16 · Silber 24)",
      prOrientation: "A4-Ausrichtung",
      prLandscape: "Querformat (Landscape)",
      prPortrait: "Hochformat (Portrait)",
      prBlankBoxes: "Handschrift-Felder",
      prDownloadHtml: "HTML laden",
      prPreview: "Vorschau",
      prSelectOne: "Mindestens 1 Bereich wählen",
      prClose: "Schließen",
      prGeneratedAt: "Stand",
      tabOverview: "Übersicht",
      tabSchedule: "Spielplan",
      tabStandings: "Tabellen",
      tabFinals: "Finalrunde",
      tabPlayers: "Spieler",
      tabAdmin: "Verwaltung",
      kicker: "Vorrunde",
      statCompleted: "Beendet",
      statRemaining: "Offen",
      statLive: "Läuft",
      statPlayers: "Spieler",
      progressLabel: "Fortschritt",
      btnViewSchedule: "Spielplan",
      btnViewStandings: "Tabellen",
      liveCourtsTitle: "4 Courts",
      currentLive: "Aktuell",
      nextMatch: "Nächstes",
      justFinished: "Soeben beendet",
      lastResult: "Letztes",
      allDoneCourt: "Alles beendet",
      openCourtSchedule: "Court-Plan",
      leadersTitle: "Gruppenführung",
      seeAllStandings: "Alle",
      group: "Gruppe",
      court: "Court",
      all: "Alle",
      statusScheduled: "Geplant",
      statusLive: "Läuft",
      statusFinal: "Beendet",
      searchPlayerPh: "Spieler oder Match",
      allTimes: "Alle Zeiten",
      viewMatrix: "Tabelle",
      viewTimeline: "Nach Zeit",
      viewByCourt: "Nach Court",
      recordScore: "Ergebnis",
      editScore: "Bearbeiten",
      roundLabel: "Runde",
      slotHeader: "Zeit",
      noMatchesFound: "Keine Spiele gefunden",
      colRank: "#",
      colPlayer: "Spieler",
      colPlayed: "Sp.",
      colPts: "Pkt.",
      colPF: "NP",
      colPA: "GP",
      colDiff: "Diff.",
      colForm: "Form",
      colQual: "Status",
      provisional: "Vorl.",
      qualified: "Quali.",
      inZone: "Top",
      eliminated: "Raus",
      team1: "Team 1",
      team2: "Team 2",
      matchNote: "Notiz",
      clearScore: "Löschen",
      cancel: "Abbrechen",
      saveResult: "Speichern",
      confirm: "Bestätigen",
      pwLabel: "Passwort",
      unlock: "Anmelden",
      pwWrong: "Falsches Passwort",
      pwTooManyAttempts: "Zu viele Fehlversuche. Bitte später erneut versuchen.",
      pwNotConfigured: "Admin-Passwort ist auf dem Server nicht konfiguriert.",
      pwManagedByEnv: "Dieses Passwort wird über Server-Umgebungsvariablen verwaltet.",
      authRequiresServer: "Admin-Login erfordert den Server-Endpunkt (/api/auth).",
      privacyLink: "Datenschutz",
      privacyTitle: "Datenschutzhinweise",
      close: "Schließen",
      scoreNeedBoth: "Beide Punkte eingeben",
      scoreNoDraw: "Remis deaktiviert",
      scoreRuleInvalid: "Regel: bis {t} (+{w}), max. {m}",
      scoreIntOnly: "Nur ganze Zahlen ≥ 0",
      scoreBelowTarget: "Zielpunktzahl {t} nicht erreicht",
      scoreOverMax: "Maximal {m} Punkte erlaubt",
      scoreNeedMargin: "Sieg mit {w} Punkten Abstand nötig",
      scoreExactMargin: "Ab {t} Punkten exakt {w} Punkte Abstand",
      scoreCapDeuce: "Bei {m} Punkten nur {m}:{l1} oder {m}:{l2}",
      forfeitT1: "Forfeit T2",
      forfeitT2: "Forfeit T1",
      retireT1: "Aufgabe T1",
      retireT2: "Aufgabe T2",
      goldRound: "Gold",
      silverRound: "Silber",
      overallRanking: "Gesamt",
      finalsTeamsTitle: "Teams",
      semifinalLabel: "Halbfinale",
      quarterfinalLabel: "Viertelfinale",
      round1Label: "Qualifikationsrunde",
      finalMatchLabel: "Finale",
      thirdPlaceLabel: "Spiel um Platz 3",
      place1: "Platz 1",
      place2: "Platz 2",
      place3: "Platz 3",
      tbd: "Offen",
      winnerOf: "Sieger",
      loserOf: "Verlierer",
      seedingModeLabel: "Quali-Modus Finalrunde",
      seedingOverall: "Gesamt (1–16 Gold, 17–40 Silber)",
      seedingByGroup: "Je Gruppe (Top 4 Gold, Rest Silber)",
      vorrundeTargetLbl: "Vorrunde Ziel",
      vorrundeMaxLbl: "Vorrunde Max",
      finalTargetLbl: "Finale Ziel",
      finalMaxLbl: "Finale Max",
      strictScoringLabel: "Punktregel prüfen",
      ruleVorrundeShort: "Vorrunde: {t} (+2), max. {m}",
      ruleFinalShort: "Finale: {t} (+2), max. {m}",
      qualGold: "Gold",
      qualSilver: "Silber",
      pairLabel: "Team",
      scoreSavedToast: "Gespeichert #{id} ({s1}–{s2})",
      scoreClearedToast: "Gelöscht #{id}",
      undo: "Rückgängig",
      undoneToast: "Rückgängig gemacht",
      unlockedToast: "Admin aktiv",
      lockedToast: "Abgemeldet",
      syncLoading: "Daten werden geladen…",
      syncSaving: "Speichern…",
      syncSaved: "Auf Server gespeichert",
      syncOffline: "Keine Serververbindung — lokal zwischengespeichert",
      syncAuthError: "Speichern fehlgeschlagen: Admin-Sitzung abgelaufen, bitte neu anmelden",
      syncConflict: "Daten wurden auf einem anderen Gerät geändert — neueste Version geladen, bitte erneut versuchen",
      syncRemoteUpdated: "Neue Daten vom Server geladen",
      winRate: "Siegquote",
      recordWDL: "S-U-N",
      personalSchedule: "Spielplan",
      withPartner: "Partner",
      vsOpponents: "Gegner",
      adminSettingsTitle: "Turnierdaten",
      fieldTitle: "Titel",
      fieldDate: "Datum",
      fieldTime: "Zeit",
      fieldLocation: "Ort",
      saveInfo: "Speichern",
      adminRulesTitle: "Wertung",
      winPts: "Sieg",
      drawPts: "Remis",
      lossPts: "Nied.",
      qualTop: "Quali-Plätze",
      targetPts: "Zielpunkte",
      allowDrawsLabel: "Remis erlauben",
      saveRules: "Übernehmen",
      adminSecurityTitle: "Passwort",
      changePwBtn: "Passwort ändern",
      changePwTitle: "Passwort ändern",
      pwTarget: "Konto",
      oldPw: "Hauptadmin-Passwort",
      newPw: "Neues Passwort",
      confirmPw: "Bestätigen",
      updatePw: "Aktualisieren",
      pwChangedToast: "Passwort geändert",
      pwMismatch: "Stimmt nicht überein",
      pwTooShort: "Min. 8 Zeichen",
      adminDataTitle: "Daten",
      exportJson: "JSON Export",
      importJson: "JSON Import",
      exportStandingsCsv: "Tabellen CSV",
      exportScheduleCsv: "Plan CSV",
      resetScores: "Ergebnisse löschen",
      resetAllSeed: "PDF-Original laden",
      resetConfirmMsg: "Alle Ergebnisse löschen",
      resetSeedConfirmMsg: "Alle 40 Spieler und 60 Spiele aus PDF wiederherstellen",
      resetDoneToast: "Ergebnisse gelöscht",
      resetSeedDoneToast: "Originaldaten geladen",
      auditTitle: "Protokoll",
      auditEmpty: "Leer",
      importSuccess: "Importiert",
      importInvalid: "Ungültige JSON-Datei",
      infoSavedToast: "Gespeichert",
      rulesSavedToast: "Übernommen",
      matchesCompletedLbl: "fertig",
      resetFilters: "Zurücksetzen",
      seedLabel: "Setzplatz",
      winShort: "S",
      drawShort: "U",
      lossShort: "N",
      addPlayer: "Spieler +",
      editPlayer: "Spieler bearbeiten",
      deletePlayer: "Löschen",
      playerSaved: "Spieler gespeichert",
      playerDeleted: "Spieler gelöscht",
      playerDupName: "Name existiert bereits",
      playerDeleteConfirm: "{name} und {n} Spiele löschen",
      addMatch: "Match +",
      editMatch: "Match bearbeiten",
      deleteMatch: "Löschen",
      startTime: "Start",
      endTime: "Ende",
      matchSaved: "Match #{id} gespeichert",
      matchDeleted: "Match #{id} gelöscht",
      matchDeleteConfirm: "Match #{id} löschen",
      matchDupId: "Match-ID existiert bereits",
      matchNeedFour: "4 verschiedene Spieler wählen",
      matchSwappedToast: "Getauscht #{a} ↔ #{b}",
      matchMovedToast: "Verschoben #{id} → Court {c} ({t})",
      playerSwappedToast: "Getauscht {a} ↔ {b}",
      playerDupInMatch: "Doppelter Spieler im Match",
      hideFinalsTabLabel: "Finale-Tab ausblenden (in Verwaltung wieder einschaltbar)",
      hideFinalsTabBtn: "Finale-Tab ausblenden",
      finalsTabHiddenToast: "Finale-Tab ausgeblendet",
      arrangeTeamsBtn: "Teams wählen",
      arrangeManualTag: "Manuell",
      arrangeModalTitle: "Teams für Spiel",
      arrangeTeamA: "Team A",
      arrangeTeamB: "Team B",
      arrangeNone: "— Leer —",
      arrangeAutoBtn: "Nach Regel",
      arrangeAutoToast: "Nach Regel zurückgesetzt",
      arrangeSaveBtn: "Speichern",
      arrangeSameTeamErr: "Teams müssen verschieden sein",
      arrangeSavedToast: "Teams gespeichert",
      arrangeResetBtn: "Nach Regel zurücksetzen",
      arrangeResetConfirm: "Alle manuellen Teams im Finale löschen?",
      arrangeResetToast: "Nach Regel zurückgesetzt",
      edit: "Bearbeiten"
    }
  };

  // ============================================
  // STATE (Dynamic groups & matches + backward compatibility)
  // ============================================
  // Chuẩn hoá tên VĐV cũ (thiếu dấu / viết thường / thiếu khoảng cách) → tên hiển thị thống nhất.
  // Chạy mỗi lần nạp state nên dữ liệu localStorage / máy chủ cũ cũng được đổi theo, không mất kết quả.
  const PLAYER_NAME_FIXES = {
    "Bui Tan Tai": "Bùi Tấn Tài",
    "Hong Tri Vuong": "Hồng Trí Vương",
    "Bui Minh Nghia": "Bùi Minh Nghĩa",
    "Hoang Phuong MLtravel": "Hoàng Phương (MLTravel)",
    "Hoàng Phương (MLtravel)": "Hoàng Phương (MLTravel)",
    "Phu Duc Nguyen": "Phú Đức Nguyễn",
    "Minh Huong Pham": "Minh Hương Phạm",
    "Pinky nguyen": "Pinky Nguyễn",
    "a Lan Viettin": "a Lân (Viettin)",
    "A Lan (Viettin)": "a Lân (Viettin)",
    "Tùng Sovo": "Tùng (Sovo)",
    "Edi Vu": "Edi Vũ",
    "Bui Son Tung": "Bùi Sơn Tùng",
    "Mai Anh Nguyen": "Mai Anh Nguyễn",
    "Quynh Huong Nguyen": "Quỳnh Hương Nguyễn",
    "Kim Phung Nguyen": "Kim Phụng Nguyễn",
    "Duc Hai": "Đức Hải",
    "Elisa Pham": "Elisa Phạm",
    "Hai Long": "Hải Long",
    "Cam Nhung": "Cẩm Nhung",
    "Ngan Ha Tran": "Ngân Hà Trần",
    "nguyên hoang long": "Nguyễn Hoàng Long",
    "Tran Duc Phong": "Trần Đức Phong",
    "Hung Anh Nguyen": "Hùng Anh Nguyễn",
    "Hoang GNS": "Hoàng (GNS)",
    "Nam Son sovo": "Nam Sơn (Sovo)",
    "Jenny Quynh": "Jenny Quỳnh"
  };

  function fixPlayerName(name) {
    return typeof name === "string" && Object.prototype.hasOwnProperty.call(PLAYER_NAME_FIXES, name)
      ? PLAYER_NAME_FIXES[name]
      : name;
  }

  function applyPlayerNameFixes(st) {
    if (!st || typeof st !== "object") return st;
    if (Array.isArray(st.groups)) {
      st.groups = st.groups.map((g) => ({
        ...g,
        players: Array.isArray(g.players)
          ? g.players.map((p) => {
              if (typeof p === "string") return fixPlayerName(p);
              if (p && typeof p === "object" && typeof p.name === "string") return { ...p, name: fixPlayerName(p.name) };
              return p;
            })
          : g.players
      }));
    }
    if (Array.isArray(st.matches)) {
      st.matches = st.matches.map((m) => ({
        ...m,
        team1: Array.isArray(m.team1) ? m.team1.map(fixPlayerName) : m.team1,
        team2: Array.isArray(m.team2) ? m.team2.map(fixPlayerName) : m.team2
      }));
    }
    return st;
  }

  let hadLocalState = false;
  try {
    hadLocalState = Boolean(localStorage.getItem(STORAGE_KEY));
  } catch {}
  let state = loadState();
  let lang = state.lang || "vi";
  let authRole = "viewer";
  let isUnlocked = false;
  let envManaged = { admin: false, super: false };
  const isSuperAdmin = () => authRole === "super";
  let activeTab = "overview";
  let pendingUnlockAction = null;
  let confirmCallback = null;
  const modalStack = [];

  const mobileMQ = typeof window !== "undefined" && window.matchMedia ? window.matchMedia("(max-width: 768px)") : null;
  function detectMobile() {
    if (mobileMQ) return mobileMQ.matches;
    return typeof window !== "undefined" ? window.innerWidth <= 768 : false;
  }
  let isMobile = detectMobile();
  if (typeof document !== "undefined" && document.body) {
    document.body.classList.toggle("is-mobile", isMobile);
  }
  let mobileMatrixCourt = 1;

  const scheduleFilter = {
    group: "ALL",
    court: "ALL",
    time: "ALL",
    status: "ALL",
    search: "",
    viewMode: isMobile ? "timeline" : "matrix" // auto-picks clean cards on mobile, matrix grid on desktop
  };
  let standingsGroupFilter = "ALL";
  let finalsViewMode = "gold"; // 'gold' | 'silver' | 'overall'
  const playersFilter = {
    group: "ALL",
    search: ""
  };

  // Drag payload for Matrix Table
  let dragState = null; // { type: 'match', matchId } | { type: 'player', matchId, team, idx, name }

  function createDefaultFinals() {
    return {
      gold: { qf1: null, qf2: null, qf3: null, qf4: null, sf1: null, sf2: null, third: null, final: null },
      silver: { r1: null, r2: null, r3: null, r4: null, qf1: null, qf2: null, qf3: null, qf4: null, sf1: null, sf2: null, third: null, final: null }
    };
  }

  function createDefaultState() {
    return {
      lang: "vi",
      meta: clone(SEED.meta),
      config: clone(SEED.config),
      groups: clone(SEED.groups),
      matches: clone(SEED.matches),
      results: {},
      finals: createDefaultFinals(),
      finalsOverrides: { gold: {}, silver: {} },
      audit: []
    };
  }

  function normalizeState(parsed) {
    const defFinals = createDefaultFinals();
    if (!parsed || typeof parsed !== "object") return createDefaultState();
    const clean = stripCredentialFields(parsed);
    return applyPlayerNameFixes({
      ...createDefaultState(),
      ...clean,
      meta: { ...clone(SEED.meta), ...(clean.meta || {}) },
      config: { ...clone(SEED.config), ...(clean.config || {}) },
      groups: Array.isArray(clean.groups) && clean.groups.length ? clean.groups : clone(SEED.groups),
      matches: Array.isArray(clean.matches) ? clean.matches : clone(SEED.matches),
      results: clean.results && typeof clean.results === "object" ? clean.results : {},
      finals: {
        gold: { ...defFinals.gold, ...(clean.finals?.gold || {}) },
        silver: { ...defFinals.silver, ...(clean.finals?.silver || {}) }
      },
      finalsOverrides: {
        gold: { ...(clean.finalsOverrides?.gold || {}) },
        silver: { ...(clean.finalsOverrides?.silver || {}) }
      },
      audit: Array.isArray(clean.audit) ? clean.audit : []
    });
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const hadLegacyCreds =
        parsed &&
        typeof parsed === "object" &&
        (Object.prototype.hasOwnProperty.call(parsed, "pwHash") ||
          Object.prototype.hasOwnProperty.call(parsed, "superPwHash"));
      const normalized = normalizeState(parsed);
      if (hadLegacyCreds) {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        } catch {}
      }
      return normalized;
    } catch (e) {
      console.error("loadState failed:", e);
      return createDefaultState();
    }
  }

  function writeLocalCache() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stripCredentialFields(state)));
    } catch (e) {
      console.error("Save failed:", e);
    }
  }

  function saveState() {
    writeLocalCache();
    if (remoteAvailable() && isUnlocked) {
      hadLocalState = true;
      queueRemotePush();
    }
  }

  // ============================================
  // SERVER SYNC (/api/state → Vercel Blob)
  // ============================================
  let remoteRev = null;
  let remoteSyncReady = false;
  let syncStatus = remoteAvailable() ? "loading" : "offline";
  let pushTimer = null;
  let pushing = false;
  let pushAgain = false;
  let pulling = false;

  function remoteAvailable() {
    return typeof fetch === "function" && /^https?:$/.test(window.location.protocol);
  }

  async function initAuthSession() {
    if (!remoteAvailable()) return;
    try {
      const res = await fetch(REMOTE_AUTH_URL, {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store"
      });
      if (!res.ok) return;
      const data = await res.json().catch(() => null);
      if (!data) return;
      if (data.envManaged && typeof data.envManaged === "object") {
        envManaged = {
          admin: Boolean(data.envManaged.admin),
          super: Boolean(data.envManaged.super)
        };
      }
      if (data.authenticated && (data.role === "admin" || data.role === "super")) {
        authRole = data.role;
        isUnlocked = true;
      } else {
        authRole = "viewer";
        isUnlocked = false;
      }
      renderAll();
    } catch (e) {
      console.error("Auth check failed:", e);
    }
  }

  function isUserEditing() {
    if (modalStack.length > 0) return true;
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName;
    if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") return false;
    return String(el.value || "").length > 0;
  }

  function setSyncStatus(next) {
    syncStatus = next;
    renderSyncBadge();
  }

  function renderSyncBadge() {
    const badge = document.getElementById("syncBadge");
    if (!badge) return;
    const keyMap = {
      loading: "syncLoading",
      saving: "syncSaving",
      saved: "syncSaved",
      offline: "syncOffline",
      "auth-error": "syncAuthError"
    };
    const label = t(keyMap[syncStatus] || "syncOffline");
    badge.className = "sync-badge sync-" + syncStatus;
    badge.title = label;
    badge.setAttribute("aria-label", label);
    const txt = document.getElementById("syncBadgeText");
    if (txt) txt.textContent = label;
  }

  function queueRemotePush(delay = 500) {
    if (!remoteAvailable()) return;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      pushTimer = null;
      pushRemoteState();
    }, delay);
  }

  async function pushRemoteState() {
    if (!remoteAvailable() || !isUnlocked) return;
    if (pushing) {
      pushAgain = true;
      return;
    }
    pushing = true;
    setSyncStatus("saving");
    const headers = { "Content-Type": "application/json" };
    if (remoteRev) headers["X-Base-Rev"] = remoteRev;
    try {
      const res = await fetch(REMOTE_STATE_URL, {
        method: "PUT",
        credentials: "same-origin",
        headers,
        body: JSON.stringify(stripCredentialFields(state)),
        cache: "no-store"
      });
      if (res.status === 401 || res.status === 403) {
        authRole = "viewer";
        isUnlocked = false;
        if (activeTab === "admin") activeTab = "overview";
        setSyncStatus("auth-error");
        renderAll();
        showToast(t("syncAuthError"), { error: true });
        return;
      }
      if (res.status === 409) {
        const data = await res.json().catch(() => ({}));
        if (data && data.state) {
          applyRemoteState(data);
          showToast(t("syncConflict"), { error: true });
        }
        return;
      }
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      remoteRev = data.rev || remoteRev;
      remoteSyncReady = true;
      setSyncStatus("saved");
    } catch (e) {
      console.error("Remote save failed:", e);
      setSyncStatus("offline");
    } finally {
      pushing = false;
      if (pushAgain) {
        pushAgain = false;
        queueRemotePush(100);
      }
    }
  }

  function applyRemoteState(data) {
    if (!data || !data.state) return false;
    state = normalizeState(data.state);
    remoteRev = data.rev || null;
    remoteSyncReady = true;
    if (state.lang && state.lang !== lang) lang = state.lang;
    writeLocalCache();
    renderAll();
    setSyncStatus("saved");
    return true;
  }

  async function syncPull() {
    if (!remoteAvailable() || pulling || pushing || pushTimer) return;
    if (typeof document !== "undefined" && document.hidden && remoteSyncReady) return;
    pulling = true;
    try {
      const res = await fetch(REMOTE_STATE_URL, { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();

      if (!data || !data.state) {
        // Server has nothing stored yet.
        if (isUnlocked && hadLocalState) {
          // Seed the server from this admin's local data (first run after upgrade).
          remoteRev = null;
          queueRemotePush(50);
          return;
        }
        if (!remoteSyncReady) {
          remoteSyncReady = true;
          setSyncStatus("saved");
        }
        return;
      }

      const isFirst = !remoteSyncReady;
      if (!isFirst && data.rev === remoteRev) {
        if (syncStatus !== "saved") setSyncStatus("saved");
        return;
      }
      if (!isFirst && isUserEditing()) return; // retry on the next poll

      applyRemoteState(data);
      if (!isFirst) showToast(t("syncRemoteUpdated"));
    } catch (e) {
      console.error("Remote load failed:", e);
      if (syncStatus !== "saving") setSyncStatus("offline");
    } finally {
      pulling = false;
    }
  }

  async function initRemoteSync() {
    if (!remoteAvailable()) {
      setSyncStatus("offline");
      return;
    }
    renderSyncBadge();
    await initAuthSession();
    await syncPull();
    setInterval(() => syncPull(), SYNC_POLL_MS);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) syncPull();
    });
    window.addEventListener("online", () => syncPull());
  }

  function t(key, vars = {}) {
    let str = (I18N[lang] && I18N[lang][key]) || I18N.vi[key] || key;
    for (const [k, v] of Object.entries(vars)) {
      str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
    }
    return str;
  }

  // ============================================
  // HELPERS
  // ============================================
  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeText(s) {
    return String(s ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .trim();
  }

  function getGroupObj(groupId) {
    return state.groups.find((g) => g.id === groupId);
  }

  function getAllPlayersCount() {
    return state.groups.reduce((sum, g) => sum + g.players.length, 0);
  }

  function getMatchResult(matchId) {
    const r = state.results[matchId];
    if (!r) return { status: "scheduled", s1: null, s2: null, note: "", updatedAt: null };
    return {
      status: r.status || "scheduled",
      s1: typeof r.s1 === "number" && Number.isInteger(r.s1) ? r.s1 : null,
      s2: typeof r.s2 === "number" && Number.isInteger(r.s2) ? r.s2 : null,
      note: r.note || "",
      updatedAt: r.updatedAt || null
    };
  }

  function isValidFinal(res) {
    return res.status === "final" && res.s1 !== null && res.s2 !== null && res.s1 >= 0 && res.s2 >= 0;
  }

  function getInitials(name) {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getTimeSlots() {
    const map = new Map();
    for (const m of state.matches) {
      if (!map.has(m.start)) map.set(m.start, m.end);
    }
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([start, end], idx) => ({ index: idx + 1, start, end }));
  }

  function getCourts() {
    const set = new Set([1, 2, 3, 4]);
    for (const m of state.matches) set.add(Number(m.court));
    return Array.from(set).sort((a, b) => a - b);
  }

  function formatAuditTime(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString(lang === "de" ? "de-DE" : "vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      });
    } catch {
      return "";
    }
  }

  function findPlayerGroup(name) {
    for (const g of state.groups) {
      if (g.players.some((p) => p.name === name)) return g;
    }
    return null;
  }

  function getNextMatchId() {
    let max = 0;
    for (const m of state.matches) if (m.id > max) max = m.id;
    return max + 1;
  }

  function pushAudit(matchId, text) {
    state.audit.unshift({ ts: new Date().toISOString(), matchId, text });
    if (state.audit.length > 80) state.audit = state.audit.slice(0, 80);
  }

  // ============================================
  // SCORE RULE VALIDATION (USAP Official Rulebook + SG Dietzenbach Spielmodus)
  // Vorrunde: 11 (+2), max 15 · Finalrunde: 15 (+2), max 21
  // Forfeit: target–0 (11–0 / 15–0) · Retirement: keep retiring pts, winner gets min(maxCap, max(target, retiring + winBy))
  // ============================================
  function parseStrictInt(raw) {
    const s = String(raw ?? "").trim();
    if (s === "") return { empty: true, ok: true, value: null };
    if (!/^\d+$/.test(s)) return { empty: false, ok: false, value: null };
    return { empty: false, ok: true, value: Number(s) };
  }

  function validateScoreByRule(s1, s2, target, winBy, maxCap) {
    if (!Number.isInteger(s1) || !Number.isInteger(s2) || s1 < 0 || s2 < 0) return false;
    if (s1 === s2) return false;
    const high = Math.max(s1, s2);
    const low = Math.min(s1, s2);
    if (high < target || high > maxCap) return false;
    if (high === target) return target - low >= winBy;
    if (high === maxCap) return low >= maxCap - winBy && low < maxCap;
    return high - low === winBy;
  }

  function validateScoreDetailed(raw1, raw2, opts) {
    const { target, winBy, maxCap, allowDraws, strictScoring, isLive } = opts;
    const p1 = parseStrictInt(raw1);
    const p2 = parseStrictInt(raw2);

    if (!p1.ok || !p2.ok) {
      return { ok: false, errorKey: "scoreIntOnly" };
    }

    if (isLive) {
      if (strictScoring) {
        if (p1.value !== null && p1.value > maxCap) return { ok: false, errorKey: "scoreOverMax", vars: { m: maxCap } };
        if (p2.value !== null && p2.value > maxCap) return { ok: false, errorKey: "scoreOverMax", vars: { m: maxCap } };
      }
      return { ok: true, s1: p1.value, s2: p2.value };
    }

    if (p1.empty || p2.empty) {
      return { ok: false, errorKey: "scoreNeedBoth" };
    }

    const s1 = p1.value;
    const s2 = p2.value;

    if (s1 === s2) {
      if (!allowDraws) return { ok: false, errorKey: "scoreNoDraw" };
      if (strictScoring && s1 > maxCap) return { ok: false, errorKey: "scoreOverMax", vars: { m: maxCap } };
      return { ok: true, s1, s2 };
    }

    if (!strictScoring) {
      return { ok: true, s1, s2 };
    }

    const high = Math.max(s1, s2);
    const low = Math.min(s1, s2);
    if (high > maxCap) return { ok: false, errorKey: "scoreOverMax", vars: { m: maxCap } };
    if (high < target) return { ok: false, errorKey: "scoreBelowTarget", vars: { t: target } };
    if (high === target && target - low < winBy) return { ok: false, errorKey: "scoreNeedMargin", vars: { w: winBy } };
    if (high === maxCap && low < maxCap - winBy) {
      return { ok: false, errorKey: "scoreCapDeuce", vars: { m: maxCap, l1: maxCap - winBy, l2: maxCap - 1 } };
    }
    if (high > target && high < maxCap && high - low !== winBy) {
      return { ok: false, errorKey: "scoreExactMargin", vars: { t: target, w: winBy } };
    }
    return { ok: true, s1, s2 };
  }

  function computeRetirementScore(retiringPts, target, winBy, maxCap) {
    const safeRet = Math.max(0, Math.min(maxCap - 1, Number.isInteger(retiringPts) ? retiringPts : 0));
    const oppPts = Math.min(maxCap, Math.max(target, safeRet + winBy));
    return { ret: safeRet, win: oppPts };
  }

  // ============================================
  // STANDINGS & GOLD / SILBER QUALIFICATION
  // ============================================
  function compareRankingRows(a, b) {
    if (b.tablePts !== a.tablePts) return b.tablePts - a.tablePts;
    if (b.diff !== a.diff) return b.diff - a.diff;
    if (b.pf !== a.pf) return b.pf - a.pf;
    if (b.wins !== a.wins) return b.wins - a.wins;
    if ((a.rank || 0) !== (b.rank || 0)) return (a.rank || 0) - (b.rank || 0);
    return a.seed - b.seed;
  }

  function computeOverallStandings() {
    const all = [];
    for (const g of state.groups) {
      const st = computeStandingsForGroup(g.id);
      for (const r of st.rows) {
        all.push({ ...r, groupRank: r.rank });
      }
    }
    all.sort(compareRankingRows);
    all.forEach((r, idx) => {
      r.overallRank = idx + 1;
    });
    return all;
  }

  function buildPairedTeams(players) {
    const n = players.length - (players.length % 2);
    const k = n / 2;
    const p = (idx) => players[idx] || null;
    return Array.from({ length: k }, (_, i) => ({
      id: `T${i + 1}`,
      pairLabel: `${i + 1} + ${n - i}`,
      p1: p(i),
      p2: p(n - 1 - i),
      seed1: i + 1,
      seed2: n - i
    }));
  }

  function getFinalDivisions() {
    const overall = computeOverallStandings();
    let goldPlayers = [];
    let silverPlayers = [];
    if (state.config.finalSeedingMode === "by-group") {
      for (const g of state.groups) {
        const st = computeStandingsForGroup(g.id);
        goldPlayers.push(...st.rows.slice(0, 4).map((r) => ({ ...r, groupRank: r.rank })));
        silverPlayers.push(...st.rows.slice(4).map((r) => ({ ...r, groupRank: r.rank })));
      }
      goldPlayers.sort(compareRankingRows);
      silverPlayers.sort(compareRankingRows);
    } else {
      goldPlayers = overall.slice(0, 16);
      silverPlayers = overall.slice(16);
    }
    goldPlayers = goldPlayers.map((r, i) => ({ ...r, divSeed: i + 1 }));
    silverPlayers = silverPlayers.map((r, i) => ({ ...r, divSeed: i + 1 }));
    return {
      overall,
      gold: { key: "gold", label: t("goldRound"), players: goldPlayers, teams: buildPairedTeams(goldPlayers) },
      silver: { key: "silver", label: t("silverRound"), players: silverPlayers, teams: buildPairedTeams(silverPlayers) }
    };
  }

  function getFinalMatchResult(divKey, slotKey) {
    const r = state.finals?.[divKey]?.[slotKey];
    if (!r) return { status: "scheduled", s1: null, s2: null, note: "", updatedAt: null };
    return {
      status: r.status || "scheduled",
      s1: typeof r.s1 === "number" && Number.isInteger(r.s1) ? r.s1 : null,
      s2: typeof r.s2 === "number" && Number.isInteger(r.s2) ? r.s2 : null,
      note: r.note || "",
      updatedAt: r.updatedAt || null
    };
  }

  function resolveBracket(divKey, teams) {
    const list = Array.isArray(teams) ? teams : [];
    const tm = (idx) => list[idx] || null;
    const pickOutcome = (r, a, b) => {
      if (!isValidFinal(r) || r.s1 === r.s2) return { win: null, lose: null };
      return r.s1 > r.s2 ? { win: a, lose: b } : { win: b, lose: a };
    };
    const findTeam = (id) => (typeof id === "string" && id ? list.find((t) => t && t.id === id) || null : null);
    const mkMatch = (key, a, b) => {
      const ov = state.finalsOverrides?.[divKey]?.[key];
      // Xếp đội thủ công (nếu có) thay cho cặp tự động của slot này.
      if (ov && typeof ov === "object") {
        if (typeof ov.a === "string") a = findTeam(ov.a);
        if (typeof ov.b === "string") b = findTeam(ov.b);
      }
      const res = getFinalMatchResult(divKey, key);
      return { key, a, b, res, out: pickOutcome(res, a, b), manual: Boolean(ov && typeof ov === "object") };
    };

    let rSlots = null;
    let qf1A = tm(0), qf2A = tm(3), qf3A = tm(1), qf4A = tm(2);
    let qf1B, qf2B, qf3B, qf4B;

    if (list.length >= 12) {
      // Silber 12 đội: 4 trận vòng loại rồi tứ kết
      rSlots = {
        r1: mkMatch("r1", tm(7), tm(8)),   // T8 vs T9
        r2: mkMatch("r2", tm(4), tm(11)),  // T5 vs T12
        r3: mkMatch("r3", tm(6), tm(9)),   // T7 vs T10
        r4: mkMatch("r4", tm(5), tm(10))   // T6 vs T11
      };
      qf1B = rSlots.r1.out.win;
      qf2B = rSlots.r2.out.win;
      qf3B = rSlots.r3.out.win;
      qf4B = rSlots.r4.out.win;
    } else {
      // Gold 8 đội: vào thẳng tứ kết
      qf1B = tm(7); // T8
      qf2B = tm(4); // T5
      qf3B = tm(6); // T7
      qf4B = tm(5); // T6
    }

    const qf1 = mkMatch("qf1", qf1A, qf1B);
    const qf2 = mkMatch("qf2", qf2A, qf2B);
    const qf3 = mkMatch("qf3", qf3A, qf3B);
    const qf4 = mkMatch("qf4", qf4A, qf4B);
    const sf1 = mkMatch("sf1", qf1.out.win, qf2.out.win);
    const sf2 = mkMatch("sf2", qf3.out.win, qf4.out.win);
    const final = mkMatch("final", sf1.out.win, sf2.out.win);
    const third = mkMatch("third", sf1.out.lose, sf2.out.lose);

    return {
      ...(rSlots || {}),
      qf1, qf2, qf3, qf4,
      sf1, sf2,
      final, third,
      podium: { first: final.out.win, second: final.out.lose, third: third.out.win }
    };
  }

  function formatTeamShort(team) {
    if (!team) return t("tbd");
    const n1 = team.p1 ? team.p1.name : "–";
    const n2 = team.p2 ? team.p2.name : "–";
    return `${n1} · ${n2}`;
  }

  // ============================================
  // STANDINGS COMPUTATION
  // ============================================
  function computeStandingsForGroup(groupId) {
    const group = getGroupObj(groupId);
    if (!group) return { group: null, rows: [], completedMatches: 0, totalMatches: 0, isGroupFinished: false };
    const cfg = state.config;
    const map = new Map();

    for (const p of group.players) {
      map.set(p.name, {
        name: p.name,
        seed: p.seed,
        group: groupId,
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        tablePts: 0,
        pf: 0,
        pa: 0,
        diff: 0,
        form: []
      });
    }

    const groupMatches = state.matches
      .filter((m) => m.group === groupId)
      .sort((a, b) => a.start.localeCompare(b.start) || a.id - b.id);

    let completedMatches = 0;
    for (const m of groupMatches) {
      const r = getMatchResult(m.id);
      if (!isValidFinal(r)) continue;
      completedMatches++;

      const t1Win = r.s1 > r.s2;
      const t2Win = r.s2 > r.s1;

      for (const name of m.team1) {
        const st = map.get(name);
        if (!st) continue;
        st.played++;
        st.pf += r.s1;
        st.pa += r.s2;
        if (t1Win) {
          st.wins++;
          st.tablePts += cfg.winPoints;
          st.form.push("W");
        } else if (t2Win) {
          st.losses++;
          st.tablePts += cfg.lossPoints;
          st.form.push("L");
        } else {
          st.draws++;
          st.tablePts += cfg.drawPoints;
          st.form.push("D");
        }
      }

      for (const name of m.team2) {
        const st = map.get(name);
        if (!st) continue;
        st.played++;
        st.pf += r.s2;
        st.pa += r.s1;
        if (t2Win) {
          st.wins++;
          st.tablePts += cfg.winPoints;
          st.form.push("W");
        } else if (t1Win) {
          st.losses++;
          st.tablePts += cfg.lossPoints;
          st.form.push("L");
        } else {
          st.draws++;
          st.tablePts += cfg.drawPoints;
          st.form.push("D");
        }
      }
    }

    const rows = Array.from(map.values());
    for (const r of rows) r.diff = r.pf - r.pa;

    rows.sort((a, b) => {
      if (b.tablePts !== a.tablePts) return b.tablePts - a.tablePts;
      if (b.diff !== a.diff) return b.diff - a.diff;
      if (b.pf !== a.pf) return b.pf - a.pf;
      if (b.wins !== a.wins) return b.wins - a.wins;
      return a.seed - b.seed;
    });

    const isGroupFinished = groupMatches.length > 0 && completedMatches === groupMatches.length;
    rows.forEach((r, idx) => {
      r.rank = idx + 1;
      if (completedMatches === 0) {
        r.qualStatus = "provisional";
      } else if (isGroupFinished) {
        r.qualStatus = r.rank <= cfg.qualifyCount ? "qualified" : "eliminated";
      } else {
        r.qualStatus = r.rank <= cfg.qualifyCount ? "in-zone" : "provisional";
      }
    });

    return { group, rows, completedMatches, totalMatches: groupMatches.length, isGroupFinished };
  }

  function getTournamentStats() {
    let completed = 0;
    let live = 0;
    for (const m of state.matches) {
      const r = getMatchResult(m.id);
      if (isValidFinal(r)) completed++;
      else if (r.status === "live") live++;
    }
    const total = state.matches.length;
    return {
      total,
      completed,
      live,
      remaining: total - completed,
      pct: total ? Math.round((completed / total) * 100) : 0
    };
  }

  // ============================================
  // MODALS (Dynamic Stacking) & HEADER
  // ============================================
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const idx = modalStack.indexOf(id);
    if (idx !== -1) modalStack.splice(idx, 1);
    modalStack.push(id);
    el.style.zIndex = String(100 + modalStack.length * 20);
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    if (id === "playerModal") {
      try {
        if (!(history.state && history.state.pbPlayerModal)) history.pushState({ pbPlayerModal: true }, "");
      } catch (e) {}
    }
  }

  function closeModal(id, opts = {}) {
    const el = document.getElementById(id);
    if (!el) return;
    const idx = modalStack.indexOf(id);
    if (idx !== -1) modalStack.splice(idx, 1);
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
    el.style.zIndex = "";
    if (id === "passwordModal") {
      document.getElementById("pwError").textContent = "";
      document.getElementById("pwInput").value = "";
      document.getElementById("pwInput").type = "password";
    }
    if (id === "playerModal" && !opts.fromHistory) {
      try {
        if (history.state && history.state.pbPlayerModal) history.back();
      } catch (e) {}
    }
  }

  function requireAdmin(callback) {
    if (isUnlocked) {
      callback();
      return;
    }
    pendingUnlockAction = callback;
    openModal("passwordModal");
    setTimeout(() => document.getElementById("pwInput").focus(), 60);
  }

  async function lockAdmin() {
    if (remoteAvailable()) {
      try {
        await fetch(REMOTE_AUTH_URL, {
          method: "DELETE",
          credentials: "same-origin",
          cache: "no-store"
        });
      } catch {}
    }
    authRole = "viewer";
    isUnlocked = false;
    if (activeTab === "admin") activeTab = "overview";
    document.querySelectorAll(".tab-panel").forEach((p) => {
      p.classList.toggle("active", p.id === `panel-${activeTab}`);
    });
    updateHeaderUI();
    renderAll();
    showToast(t("lockedToast"));
  }

  function showConfirm(message, onConfirm) {
    document.getElementById("confirmMessage").textContent = message;
    confirmCallback = onConfirm;
    openModal("confirmModal");
  }

  function showToast(message, opts = {}) {
    const wrap = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = "toast" + (opts.error ? " error" : "");
    const textSpan = document.createElement("span");
    textSpan.textContent = message;
    toast.appendChild(textSpan);

    if (typeof opts.onUndo === "function") {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "toast-undo";
      btn.textContent = t("undo");
      btn.addEventListener("click", () => {
        opts.onUndo();
        toast.remove();
      });
      toast.appendChild(btn);
    }

    wrap.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "opacity 180ms cubic-bezier(0.22, 1, 0.36, 1), transform 180ms cubic-bezier(0.22, 1, 0.36, 1)";
      setTimeout(() => toast.remove(), 200);
    }, opts.onUndo ? 5500 : 3000);
  }

  function syncMobileNav() {
    const mobile = document.getElementById("mobileNav");
    if (!mobile) return;
    const stats = getTournamentStats();
    const tabs = [
      { id: "overview", label: t("tabOverview") },
      { id: "schedule", label: `${t("tabSchedule")} · ${stats.completed}/${stats.total}` },
      { id: "standings", label: t("tabStandings") },
      { id: "finals", label: t("tabFinals") },
      { id: "players", label: t("tabPlayers") }
    ].filter((tb) => !(state.config.hideFinalsTab && tb.id === "finals"));
    if (isUnlocked) tabs.push({ id: "admin", label: t("tabAdmin") });
    mobile.innerHTML = tabs
      .map((tb) => `<button class="nav-tab ${activeTab === tb.id ? "active" : ""}" data-tab="${tb.id}" type="button">${tb.label}</button>`)
      .join("");
    mobile.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
  }

  const NAV_ICONS = {
    overview: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect></svg>`,
    schedule: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`,
    standings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>`,
    finals: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path><path d="M4 22h16"></path><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path></svg>`,
    players: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
    admin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`
  };

  function renderBottomNav() {
    const nav = document.getElementById("bottomNav");
    if (!nav) return;
    const stats = getTournamentStats();
    const items = [
      { id: "overview", label: t("navHome"), icon: NAV_ICONS.overview },
      { id: "schedule", label: t("navPlan"), icon: NAV_ICONS.schedule, badge: `${stats.completed}/${stats.total}` },
      { id: "standings", label: t("navTable"), icon: NAV_ICONS.standings },
      { id: "finals", label: t("navFinal"), icon: NAV_ICONS.finals },
      { id: "players", label: t("navPlayer"), icon: NAV_ICONS.players }
    ].filter((it) => !(state.config.hideFinalsTab && it.id === "finals"));
    if (isUnlocked) items.push({ id: "admin", label: t("navAdmin"), icon: NAV_ICONS.admin });
    nav.innerHTML = items
      .map(
        (it) => `
        <button type="button" class="bnav-item ${activeTab === it.id ? "active" : ""}" data-tab="${it.id}">
          ${it.badge ? `<span class="bnav-dot-count">${it.badge}</span>` : ""}
          ${it.icon}
          <span class="bnav-lbl">${it.label}</span>
        </button>`
      )
      .join("");
    nav.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });
  }

  function updateHeaderUI() {
    document.body.classList.toggle("is-mobile", isMobile);
    const shortMobileTitle = state.meta.title.length > 18 ? "SGD Pickleball" : state.meta.title;
    document.getElementById("headerTitle").textContent = isMobile ? shortMobileTitle : state.meta.title;
    document.getElementById("headerMeta").textContent = `${state.meta.dateLabel} · ${state.meta.timeRange}`;
    document.getElementById("footerInfo").textContent = `${state.meta.title} · ${state.meta.location}`;
    document.title = state.meta.title;

    const stats = getTournamentStats();
    document.getElementById("navMatchBadge").textContent = `${stats.completed}/${stats.total}`;

    // Show Admin tab ONLY when logged into Admin mode
    const adminTabBtn = document.getElementById("adminNavTab");
    if (adminTabBtn) adminTabBtn.style.display = isUnlocked ? "" : "none";

    // Ẩn tab Chung kết khi cấu hình tắt; đang đứng ở đó thì quay về Tổng quan
    const hideFinals = Boolean(state.config.hideFinalsTab);
    const finalsNavTab = document.getElementById("finalsNavTab");
    if (finalsNavTab) finalsNavTab.style.display = hideFinals ? "none" : "";
    if (hideFinals && activeTab === "finals") {
      activeTab = "overview";
      document.querySelectorAll(".tab-panel").forEach((p) => {
        p.classList.toggle("active", p.id === "panel-overview");
      });
    }

    // Auth button text: "Admin" when locked, "Logout" when unlocked (both VI and DE)
    const authBtn = document.getElementById("authToggleBtn");
    const authIcon = document.getElementById("authIcon");
    const authLabel = document.getElementById("authLabel");
    if (isUnlocked) {
      authBtn.classList.remove("locked");
      authBtn.classList.add("unlocked");
      authIcon.innerHTML = ICONS.unlock;
      authLabel.textContent = "Logout";
    } else {
      authBtn.classList.remove("unlocked");
      authBtn.classList.add("locked");
      authIcon.innerHTML = ICONS.lock;
      authLabel.textContent = "Admin";
    }

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });

    document.querySelectorAll("#mainNav .nav-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === activeTab);
    });

    renderSyncBadge();
    syncMobileNav();
    renderBottomNav();
  }

  // ============================================
  // MATCH CARD COMPONENT
  // ============================================
  function renderMatchCard(match, options = {}) {
    const r = getMatchResult(match.id);
    const isFinal = isValidFinal(r);
    const isLive = r.status === "live";
    const t1Win = isFinal && r.s1 > r.s2;
    const t2Win = isFinal && r.s2 > r.s1;
    const isDraw = isFinal && r.s1 === r.s2;

    const statusText = isFinal ? t("statusFinal") : isLive ? t("statusLive") : t("statusScheduled");
    const statusCls = isFinal ? "final" : isLive ? "live" : "scheduled";

    const s1Cls = isFinal ? (t1Win ? "win" : isDraw ? "draw" : "lose") : isLive && r.s1 !== null ? "live" : "";
    const s2Cls = isFinal ? (t2Win ? "win" : isDraw ? "draw" : "lose") : isLive && r.s2 !== null ? "live" : "";

    const btnLabel = isFinal || isLive ? t("editScore") : t("recordScore");
    const compact = Boolean(options.compact);

    const metaParts = [
      `<span class="meta-id">#${match.id}</span>`,
      `<span>${match.start}–${match.end}</span>`
    ];
    if (!options.hideCourt) metaParts.push(`<span>${t("court")} ${match.court}</span>`);
    if (!options.hideGroup) {
      metaParts.push(`<span class="meta-group"><span class="group-dot dot-${match.group}"></span>${t("group")} ${match.group}</span>`);
    }

    return `
      <article class="match-card ${compact ? "compact" : ""} ${isLive ? "is-live" : ""} ${isFinal ? "is-final" : ""}">
        <div class="match-meta-row">
          <div class="match-meta-left">${metaParts.join('<span class="meta-sep">·</span>')}</div>
          <span class="status-text ${statusCls}">
            ${isLive ? '<span class="live-dot"></span>' : ""}
            ${statusText}
          </span>
        </div>

        <div class="match-teams-grid">
          <div class="team-block ${t1Win ? "winner" : t2Win ? "loser" : ""}">
            ${match.team1
              .map((p) => `<button type="button" class="player-chip-link" data-open-player="${escapeHtml(p)}">${escapeHtml(p)}</button>`)
              .join("")}
          </div>

          <div class="score-center">
            <span class="score-val ${s1Cls}">${r.s1 !== null ? r.s1 : "–"}</span>
            <span class="score-sep">:</span>
            <span class="score-val ${s2Cls}">${r.s2 !== null ? r.s2 : "–"}</span>
          </div>

          <div class="team-block right ${t2Win ? "winner" : t1Win ? "loser" : ""}">
            ${match.team2
              .map((p) => `<button type="button" class="player-chip-link" data-open-player="${escapeHtml(p)}">${escapeHtml(p)}</button>`)
              .join("")}
          </div>
        </div>

        ${
          r.note || isUnlocked
            ? `<div class="match-footer-row">
                <span class="match-note-text">${r.note ? escapeHtml(r.note) : ""}</span>
                ${
                  isUnlocked
                    ? `<div class="match-footer-actions">
                        ${
                          !compact
                            ? `<button type="button" class="btn-mini-icon" data-edit-match-meta="${match.id}" title="${t("editMatch")}" aria-label="${t("editMatch")}">${ICONS.calendar}</button>`
                            : ""
                        }
                        <button type="button" class="btn-score-action unlocked" data-edit-match="${match.id}">
                          ${ICONS.edit}
                          <span>${btnLabel}</span>
                        </button>
                      </div>`
                    : ""
                }
              </div>`
            : ""
        }
      </article>
    `;
  }

  // ============================================
  // TAB 1: OVERVIEW (Clean, zero redundant copy)
  // ============================================
  function renderOverview() {
    const panel = document.getElementById("panel-overview");
    const stats = getTournamentStats();
    const totalPlayers = getAllPlayersCount();

    const courtsHtml = state.groups
      .map((g) => {
        const courtMatches = state.matches
          .filter((m) => m.group === g.id)
          .sort((a, b) => a.start.localeCompare(b.start) || a.id - b.id);
        const done = courtMatches.filter((m) => isValidFinal(getMatchResult(m.id)));
        const live = courtMatches.find((m) => getMatchResult(m.id).status === "live") || null;
        const next = courtMatches.find((m) => getMatchResult(m.id).status === "scheduled") || null;
        const lastDone = done.length ? done[done.length - 1] : null;

        const slotBox = (labelKey, match, isLive) => `
              <div>
                <div class="court-slot-label ${isLive ? "is-live" : ""}">
                  ${isLive ? '<span class="live-dot"></span>' : ""}
                  <span>${t(labelKey)}</span>
                </div>
                ${renderMatchCard(match, { compact: true, hideCourt: true, hideGroup: true })}
              </div>`;

        // Người xem: ưu tiên Đang thi đấu > Vừa xong > Kế tiếp (chỉ 1 ô).
        // Admin: hiện cả 3 ô nếu có.
        const slots = isUnlocked
          ? [
              live ? slotBox("currentLive", live, true) : "",
              lastDone ? slotBox("justFinished", lastDone) : "",
              next ? slotBox("nextMatch", next) : ""
            ].filter(Boolean)
          : live
            ? [slotBox("currentLive", live, true)]
            : lastDone
              ? [slotBox("justFinished", lastDone)]
              : next
                ? [slotBox("nextMatch", next)]
                : [];

        return `
          <div class="court-card">
            <div class="court-card-head head-${g.id}">
              <div class="court-card-title">${t("court")} ${g.court} · ${t("group")} ${g.id}</div>
              <span class="court-card-meta">${done.length}/${courtMatches.length}</span>
            </div>

            <div class="court-card-body">
              ${slots.length ? slots.join("") : `<div class="empty-state">${t("allDoneCourt")}</div>`}
            </div>

            <div class="court-card-foot">
              <div class="court-foot-track">
                <div class="court-foot-fill head-${g.id}" style="transform: scaleX(${courtMatches.length ? done.length / courtMatches.length : 0});"></div>
              </div>
              <button type="button" class="btn-link" data-goto-court="${g.court}">
                <span>${t("openCourtSchedule")}</span>
                ${ICONS.chevronRight}
              </button>
            </div>
          </div>
        `;
      })
      .join("");

    const leadersHtml = state.groups
      .map((g) => {
        const st = computeStandingsForGroup(g.id);
        const top = st.rows.slice(0, 4);
        return `
          <div class="leader-card">
            <div class="leader-card-head head-${g.id}">
              <span>${t("group")} ${g.id} · ${t("court")} ${g.court}</span>
              <span class="leader-meta-count">${st.completedMatches}/${st.totalMatches}</span>
            </div>
            <div>
              ${top
                .map(
                  (r) => `
                  <div class="leader-row" data-open-player="${escapeHtml(r.name)}">
                    <span class="rank-num ${r.rank === 1 && r.played > 0 ? "top-1" : r.rank <= 4 && r.played > 0 ? "top-qual" : ""}">${r.rank}</span>
                    <span class="leader-name">${escapeHtml(r.name)}</span>
                    <span class="leader-pts">${r.tablePts}</span>
                  </div>`
                )
                .join("")}
            </div>
          </div>
        `;
      })
      .join("");

    panel.innerHTML = `
      <div class="toolbar overview-bar">
        <div class="overview-stats">
          <div class="ov-item">
            <span class="ov-val">${stats.completed}/${stats.total}</span>
            <span class="ov-lbl">${t("statCompleted")}</span>
          </div>
          <div class="ov-item">
            <span class="ov-val">${stats.remaining}</span>
            <span class="ov-lbl">${t("statRemaining")}</span>
          </div>
          <div class="ov-item">
            <span class="ov-val ${stats.live > 0 ? "is-live" : ""}">${stats.live}</span>
            <span class="ov-lbl">${stats.live > 0 ? '<span class="live-dot"></span>' : ""}${t("statLive")}</span>
          </div>
          <div class="ov-item">
            <span class="ov-val">${totalPlayers}</span>
            <span class="ov-lbl">${t("statPlayers")}</span>
          </div>
        </div>
        <div class="ov-progress">
          <span class="ov-lbl">${t("progressLabel")}</span>
          <div class="progress-track">
            <div class="progress-fill" style="transform: scaleX(${stats.total ? stats.completed / stats.total : 0});"></div>
          </div>
          <span class="ov-pct">${stats.pct}%</span>
        </div>
      </div>

      <div class="section-head" style="margin-top:0;">
        <h2 class="section-title">${t("liveCourtsTitle")}</h2>
      </div>
      <div class="courts-grid">${courtsHtml}</div>

      <div class="section-head">
        <h2 class="section-title">${t("leadersTitle")}</h2>
        <button type="button" class="btn-link" data-goto-tab="standings">
          <span>${t("seeAllStandings")}</span>
          ${ICONS.chevronRight}
        </button>
      </div>
      <div class="leaders-grid">${leadersHtml}</div>
    `;
  }

  // ============================================
  // TAB 2: SCHEDULE (Matrix Table + Drag & Drop + Timeline + By Court)
  // ============================================
  function getFilteredMatches() {
    const q = normalizeText(scheduleFilter.search);
    return state.matches.filter((m) => {
      if (scheduleFilter.group !== "ALL" && m.group !== scheduleFilter.group) return false;
      if (scheduleFilter.court !== "ALL" && String(m.court) !== String(scheduleFilter.court)) return false;
      if (scheduleFilter.time !== "ALL" && m.start !== scheduleFilter.time) return false;
      const r = getMatchResult(m.id);
      if (scheduleFilter.status !== "ALL") {
        if (scheduleFilter.status === "final" && !isValidFinal(r)) return false;
        if (scheduleFilter.status === "live" && r.status !== "live") return false;
        if (scheduleFilter.status === "scheduled" && (isValidFinal(r) || r.status === "live")) return false;
      }
      if (q) {
        const hay = normalizeText(`${m.id} #${m.id} ${m.team1.join(" ")} ${m.team2.join(" ")}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderMobileMatrixView(host, filteredList) {
    const courts = getCourts();
    if (!courts.includes(Number(mobileMatrixCourt))) mobileMatrixCourt = courts[0] || 1;
    if (scheduleFilter.group !== "ALL") {
      const gSel = getGroupObj(scheduleFilter.group);
      if (gSel) mobileMatrixCourt = Number(gSel.court);
    }

    const tabsHtml = courts
      .map((c) => {
        const g = state.groups.find((x) => Number(x.court) === Number(c));
        const gId = g ? g.id : "A";
        return `<button type="button" class="mc-tab mc-${gId} ${Number(mobileMatrixCourt) === Number(c) ? "active" : ""}" data-mc-court="${c}">S${c}${g ? ` · ${g.id}` : ""}</button>`;
      })
      .join("");

    const courtMatches = state.matches
      .filter((m) => Number(m.court) === Number(mobileMatrixCourt))
      .filter((m) => scheduleFilter.time === "ALL" || m.start === scheduleFilter.time)
      .sort((a, b) => a.start.localeCompare(b.start) || a.id - b.id);

    const filteredIds = new Set(filteredList.map((m) => m.id));
    const listHtml = courtMatches.length
      ? courtMatches
          .map((m) => {
            const dimmed = !filteredIds.has(m.id);
            const r = getMatchResult(m.id);
            const isFinal = isValidFinal(r);
            const isLive = r.status === "live";
            const t1Win = isFinal && r.s1 > r.s2;
            const t2Win = isFinal && r.s2 > r.s1;
            const statusTxt = isFinal ? t("statusFinal") : isLive ? t("statusLive") : t("statusScheduled");
            const statusCls = isFinal ? "final" : isLive ? "live" : "scheduled";
            return `
              <div class="mm-row ${isFinal ? "is-final" : isLive ? "is-live" : ""}" style="${dimmed ? "opacity:0.35;" : ""}">
                <div class="mm-head">
                  <div class="match-meta-left">
                    <span class="meta-id">#${m.id}</span>
                    <span class="mm-time">${m.start}–${m.end}</span>
                  </div>
                  <div style="display:flex;align-items:center;gap:6px;">
                    <span class="status-text ${statusCls}">${isLive ? '<span class="live-dot"></span>' : ""}${statusTxt}</span>
                    ${
                      isUnlocked
                        ? `<button type="button" class="btn-mini-icon" data-edit-match-meta="${m.id}" title="${t("editMatch")}">${ICONS.calendar}</button>
                           <button type="button" class="btn-score-action unlocked" style="height:28px;padding:0 8px;font-size:12px;" data-edit-match="${m.id}">${ICONS.edit}</button>`
                        : ""
                    }
                  </div>
                </div>
                <div class="mm-teams">
                  <div class="mm-team ${t1Win ? "winner" : t2Win ? "loser" : ""}">
                    <button type="button" class="player-chip-link" data-open-player="${escapeHtml(m.team1[0])}">${escapeHtml(m.team1[0])}</button>
                    <button type="button" class="player-chip-link" data-open-player="${escapeHtml(m.team1[1])}">${escapeHtml(m.team1[1])}</button>
                  </div>
                  <div class="score-center">
                    <span class="score-val ${isFinal ? (t1Win ? "win" : t2Win ? "lose" : "draw") : isLive && r.s1 !== null ? "live" : ""}">${r.s1 !== null ? r.s1 : "–"}</span>
                    <span class="score-sep">:</span>
                    <span class="score-val ${isFinal ? (t2Win ? "win" : t1Win ? "lose" : "draw") : isLive && r.s2 !== null ? "live" : ""}">${r.s2 !== null ? r.s2 : "–"}</span>
                  </div>
                  <div class="mm-team right ${t2Win ? "winner" : t1Win ? "loser" : ""}">
                    <button type="button" class="player-chip-link" data-open-player="${escapeHtml(m.team2[0])}">${escapeHtml(m.team2[0])}</button>
                    <button type="button" class="player-chip-link" data-open-player="${escapeHtml(m.team2[1])}">${escapeHtml(m.team2[1])}</button>
                  </div>
                </div>
              </div>`;
          })
          .join("")
      : `<div class="empty-state">${t("noMatchesFound")}</div>`;

    host.innerHTML = `
      <div class="mobile-court-tabs">${tabsHtml}</div>
      <div class="mobile-matrix-list">${listHtml}</div>
    `;

    host.querySelectorAll("[data-mc-court]").forEach((btn) => {
      btn.addEventListener("click", () => {
        mobileMatrixCourt = Number(btn.dataset.mcCourt);
        if (scheduleFilter.group !== "ALL") scheduleFilter.group = "ALL";
        renderSchedule();
      });
    });
  }

  function renderMatrixView(host, filteredList) {
    if (isMobile) {
      renderMobileMatrixView(host, filteredList);
      return;
    }
    const slots = getTimeSlots();
    const courts = getCourts();
    const filteredIds = new Set(filteredList.map((m) => m.id));

    const headerCols = courts
      .map((c) => {
        const g = state.groups.find((x) => Number(x.court) === Number(c));
        const headCls = g ? `head-${g.id}` : "head-A";
        return `<th class="${headCls}">${t("court")} ${c}${g ? ` · ${t("group")} ${g.id}` : ""}</th>`;
      })
      .join("");

    const rowsHtml = slots
      .map((slot) => {
        if (scheduleFilter.time !== "ALL" && slot.start !== scheduleFilter.time) return "";
        const cellsHtml = courts
          .map((court) => {
            const match = state.matches.find((m) => m.start === slot.start && Number(m.court) === Number(court));
            const dropAttrs = isUnlocked
              ? `data-drop-slot="1" data-slot-start="${slot.start}" data-slot-end="${slot.end}" data-slot-court="${court}"`
              : "";

            if (!match) {
              return `
                <td class="matrix-drop-cell" ${dropAttrs}>
                  ${
                    isUnlocked
                      ? `<button type="button" class="matrix-empty-btn" data-add-match-slot="1" data-slot-start="${slot.start}" data-slot-end="${slot.end}" data-slot-court="${court}" title="${t("addMatch")}">+</button>`
                      : `<div class="matrix-empty-dash">–</div>`
                  }
                </td>
              `;
            }

            const dimmed = !filteredIds.has(match.id);
            const r = getMatchResult(match.id);
            const isFinal = isValidFinal(r);
            const isLive = r.status === "live";
            const scoreStr = r.s1 !== null && r.s2 !== null ? `${r.s1}:${r.s2}` : "–";

            const renderMatrixPlayer = (name, team, idx) => `
              <span
                class="matrix-player ${isUnlocked ? "is-draggable" : "is-link"}"
                title="${escapeHtml(name)}"
                ${
                  isUnlocked
                    ? `draggable="true" data-drag-player="1" data-match-id="${match.id}" data-team="${team}" data-idx="${idx}" data-player-name="${escapeHtml(name)}"`
                    : `data-open-player="${escapeHtml(name)}"`
                }
              >${escapeHtml(name)}</span>
            `;

            return `
              <td class="matrix-drop-cell" ${dropAttrs}>
                <div
                  class="matrix-tile ${isFinal ? "is-final" : isLive ? "is-live" : ""} ${isUnlocked ? "is-draggable" : "is-readonly"}"
                  style="${dimmed ? "opacity:0.25;" : ""}"
                  ${isUnlocked ? `draggable="true" data-drag-match="${match.id}" data-edit-match="${match.id}"` : ""}
                >
                  <div class="matrix-tile-head">
                    <span class="matrix-tile-id">
                      <span class="group-dot dot-${match.group}"></span>
                      #${match.id}
                    </span>
                    <div class="matrix-tile-actions">
                      <span class="matrix-tile-score">${scoreStr}</span>
                      ${
                        isUnlocked
                          ? `<button type="button" class="matrix-edit-btn" data-edit-match-meta="${match.id}" title="${t("editMatch")}" aria-label="${t("editMatch")}">${ICONS.edit}</button>`
                          : ""
                      }
                    </div>
                  </div>
                  <div class="matrix-teams">
                    <div class="matrix-team">
                      ${renderMatrixPlayer(match.team1[0], 1, 0)}
                      ${renderMatrixPlayer(match.team1[1], 1, 1)}
                    </div>
                    <span class="matrix-vs">:</span>
                    <div class="matrix-team right">
                      ${renderMatrixPlayer(match.team2[0], 2, 0)}
                      ${renderMatrixPlayer(match.team2[1], 2, 1)}
                    </div>
                  </div>
                </div>
              </td>
            `;
          })
          .join("");

        return `
          <tr>
            <td class="matrix-slot-cell">
              <div class="matrix-slot-time">${slot.start}–${slot.end}</div>
              <div class="matrix-slot-round">${t("roundLabel")} ${slot.index}</div>
            </td>
            ${cellsHtml}
          </tr>
        `;
      })
      .join("");

    host.innerHTML = `
      <div class="matrix-card">
        <div class="matrix-scroll">
          <table class="matrix-table">
            <thead>
              <tr>
                <th class="col-slot">${t("slotHeader")}</th>
                ${headerCols}
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;

    if (isUnlocked) bindMatrixDragDrop(host);
  }

  function bindMatrixDragDrop(host) {
    // 1. Drag match tile
    host.querySelectorAll("[data-drag-match]").forEach((tile) => {
      tile.addEventListener("dragstart", (e) => {
        if (dragState && dragState.type === "player") return;
        const matchId = Number(tile.dataset.dragMatch);
        dragState = { type: "match", matchId };
        tile.classList.add("is-dragging");
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", `match:${matchId}`);
      });
      tile.addEventListener("dragend", () => {
        tile.classList.remove("is-dragging");
        host.querySelectorAll(".drop-over, .player-drop-over").forEach((el) => {
          el.classList.remove("drop-over", "player-drop-over");
        });
        dragState = null;
      });
    });

    // 2. Drag player chip inside tile (stops propagation so it swaps player, not whole match)
    host.querySelectorAll("[data-drag-player]").forEach((chip) => {
      chip.addEventListener("dragstart", (e) => {
        e.stopPropagation();
        dragState = {
          type: "player",
          matchId: Number(chip.dataset.matchId),
          team: Number(chip.dataset.team),
          idx: Number(chip.dataset.idx),
          name: chip.dataset.playerName
        };
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", `player:${dragState.matchId}:${dragState.team}:${dragState.idx}`);
      });
      chip.addEventListener("dragover", (e) => {
        if (!dragState || dragState.type !== "player") return;
        e.preventDefault();
        e.stopPropagation();
        chip.classList.add("player-drop-over");
      });
      chip.addEventListener("dragleave", () => chip.classList.remove("player-drop-over"));
      chip.addEventListener("drop", (e) => {
        if (!dragState || dragState.type !== "player") return;
        e.preventDefault();
        e.stopPropagation();
        chip.classList.remove("player-drop-over");
        const target = {
          matchId: Number(chip.dataset.matchId),
          team: Number(chip.dataset.team),
          idx: Number(chip.dataset.idx),
          name: chip.dataset.playerName
        };
        performPlayerSwap(dragState, target);
        dragState = null;
      });
      chip.addEventListener("dragend", () => {
        host.querySelectorAll(".player-drop-over").forEach((el) => el.classList.remove("player-drop-over"));
        dragState = null;
      });
    });

    // 3. Drop cell for moving/swapping matches
    host.querySelectorAll("[data-drop-slot]").forEach((cell) => {
      cell.addEventListener("dragover", (e) => {
        if (!dragState || dragState.type !== "match") return;
        e.preventDefault();
        cell.classList.add("drop-over");
      });
      cell.addEventListener("dragleave", () => cell.classList.remove("drop-over"));
      cell.addEventListener("drop", (e) => {
        if (!dragState || dragState.type !== "match") return;
        e.preventDefault();
        cell.classList.remove("drop-over");
        const start = cell.dataset.slotStart;
        const end = cell.dataset.slotEnd;
        const court = Number(cell.dataset.slotCourt);
        performMatchMoveOrSwap(dragState.matchId, start, end, court);
        dragState = null;
      });
    });
  }

  function performMatchMoveOrSwap(srcId, targetStart, targetEnd, targetCourt) {
    const src = state.matches.find((m) => m.id === srcId);
    if (!src) return;
    if (src.start === targetStart && Number(src.court) === targetCourt) return;

    const prevSnapshot = clone(state.matches);
    const dst = state.matches.find((m) => m.start === targetStart && Number(m.court) === targetCourt);

    if (dst) {
      const tmpStart = src.start, tmpEnd = src.end, tmpCourt = src.court;
      src.start = dst.start;
      src.end = dst.end;
      src.court = dst.court;
      dst.start = tmpStart;
      dst.end = tmpEnd;
      dst.court = tmpCourt;
      pushAudit(src.id, `#${src.id} ↔ #${dst.id}`);
      saveState();
      renderAll();
      showToast(t("matchSwappedToast", { a: src.id, b: dst.id }), {
        onUndo: () => {
          state.matches = prevSnapshot;
          saveState();
          renderAll();
          showToast(t("undoneToast"));
        }
      });
    } else {
      src.start = targetStart;
      src.end = targetEnd;
      src.court = targetCourt;
      pushAudit(src.id, `#${src.id} → C${targetCourt} ${targetStart}`);
      saveState();
      renderAll();
      showToast(t("matchMovedToast", { id: src.id, c: targetCourt, t: targetStart }), {
        onUndo: () => {
          state.matches = prevSnapshot;
          saveState();
          renderAll();
          showToast(t("undoneToast"));
        }
      });
    }
  }

  function performPlayerSwap(src, dst) {
    if (src.matchId === dst.matchId && src.team === dst.team && src.idx === dst.idx) return;
    const mA = state.matches.find((m) => m.id === src.matchId);
    const mB = state.matches.find((m) => m.id === dst.matchId);
    if (!mA || !mB) return;

    const prevSnapshot = clone(state.matches);
    const arrA = src.team === 1 ? mA.team1 : mA.team2;
    const arrB = dst.team === 1 ? mB.team1 : mB.team2;
    const nameA = arrA[src.idx];
    const nameB = arrB[dst.idx];

    arrA[src.idx] = nameB;
    arrB[dst.idx] = nameA;

    // Validate no duplicate player inside either match
    const checkA = new Set([...mA.team1, ...mA.team2]).size === 4;
    const checkB = new Set([...mB.team1, ...mB.team2]).size === 4;
    if (!checkA || !checkB) {
      state.matches = prevSnapshot;
      showToast(t("playerDupInMatch"), { error: true });
      return;
    }

    pushAudit(mA.id, `${nameA} ↔ ${nameB}`);
    saveState();
    renderAll();
    showToast(t("playerSwappedToast", { a: nameA, b: nameB }), {
      onUndo: () => {
        state.matches = prevSnapshot;
        saveState();
        renderAll();
        showToast(t("undoneToast"));
      }
    });
  }

  function renderScheduleResultsOnly() {
    const host = document.getElementById("scheduleResultsHost");
    if (!host) return;
    const list = getFilteredMatches();

    if (scheduleFilter.viewMode === "matrix") {
      renderMatrixView(host, list);
      return;
    }

    if (list.length === 0) {
      host.innerHTML = `<div class="empty-state">${t("noMatchesFound")}</div>`;
      return;
    }

    if (scheduleFilter.viewMode === "court") {
      host.innerHTML = state.groups
        .map((g) => {
          const items = list
            .filter((m) => m.court === g.court)
            .sort((a, b) => a.start.localeCompare(b.start) || a.id - b.id);
          if (items.length === 0) return "";
          const done = items.filter((m) => isValidFinal(getMatchResult(m.id))).length;
          return `
            <div class="round-group">
              <div class="round-group-head">
                <div class="round-time-label">
                  <span class="round-badge head-${g.id}">${t("court")} ${g.court}</span>
                  <span>${t("group")} ${g.id}</span>
                </div>
                <span class="round-meta">${done}/${items.length} ${t("matchesCompletedLbl")}</span>
              </div>
              <div class="matches-grid">
                ${items.map((m) => renderMatchCard(m, { hideCourt: true, hideGroup: true })).join("")}
              </div>
            </div>
          `;
        })
        .join("");
      return;
    }

    const slots = getTimeSlots();
    host.innerHTML = slots
      .map((slot) => {
        const items = list
          .filter((m) => m.start === slot.start)
          .sort((a, b) => a.court - b.court);
        if (items.length === 0) return "";
        const done = items.filter((m) => isValidFinal(getMatchResult(m.id))).length;
        return `
          <div class="round-group">
            <div class="round-group-head">
              <div class="round-time-label">
                <span class="round-badge">${t("roundLabel")} ${slot.index}</span>
                <span>${slot.start}–${slot.end}</span>
              </div>
              <span class="round-meta">${done}/${items.length} ${t("matchesCompletedLbl")}</span>
            </div>
            <div class="matches-grid">
              ${items.map((m) => renderMatchCard(m)).join("")}
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderSchedule() {
    const panel = document.getElementById("panel-schedule");
    const slots = getTimeSlots();

    panel.innerHTML = `
      <div class="toolbar no-print">
        <div class="toolbar-row">
          <div class="segmented" id="schedGroupPills">
            <button type="button" class="seg-filter-btn ${scheduleFilter.group === "ALL" ? "active" : ""}" data-sg="ALL">${t("all")}</button>
            ${state.groups
              .map(
                (g) => `
                <button type="button" class="seg-filter-btn ${scheduleFilter.group === g.id ? "active" : ""}" data-sg="${g.id}">
                  <span class="group-dot dot-${g.id}"></span>
                  <span>${isMobile ? g.id : `${t("group")} ${g.id}`}</span>
                </button>`
              )
              .join("")}
          </div>

          <div class="toolbar-right">
            <div class="segmented">
              <button type="button" class="seg-filter-btn ${scheduleFilter.viewMode === "matrix" ? "active" : ""}" data-sv="matrix">${isMobile ? t("court") : t("viewMatrix")}</button>
              <button type="button" class="seg-filter-btn ${scheduleFilter.viewMode === "timeline" ? "active" : ""}" data-sv="timeline">${t("viewTimeline")}</button>
              <button type="button" class="seg-filter-btn ${scheduleFilter.viewMode === "court" ? "active" : ""}" data-sv="court">${t("viewByCourt")}</button>
            </div>
            ${
              isUnlocked
                ? `<button type="button" class="btn btn-primary btn-sm" id="addMatchBtn">${ICONS.plus}<span>${t("addMatch")}</span></button>`
                : ""
            }
          </div>
        </div>

        <div class="toolbar-row">
          <div class="search-wrap">
            ${ICONS.search}
            <input type="text" id="scheduleSearchInput" class="search-input" value="${escapeHtml(scheduleFilter.search)}" placeholder="${t("searchPlayerPh")}" />
          </div>

          <div class="filter-controls">
            <select id="scheduleTimeSelect" class="select-sm" aria-label="Time slot">
              <option value="ALL">${t("allTimes")}</option>
              ${slots
                .map(
                  (s) =>
                    `<option value="${s.start}" ${scheduleFilter.time === s.start ? "selected" : ""}>${t("roundLabel")} ${s.index} · ${s.start}–${s.end}</option>`
                )
                .join("")}
            </select>

            <select id="scheduleStatusSelect" class="select-sm" aria-label="Status">
              <option value="ALL" ${scheduleFilter.status === "ALL" ? "selected" : ""}>${t("all")}</option>
              <option value="scheduled" ${scheduleFilter.status === "scheduled" ? "selected" : ""}>${t("statusScheduled")}</option>
              <option value="live" ${scheduleFilter.status === "live" ? "selected" : ""}>${t("statusLive")}</option>
              <option value="final" ${scheduleFilter.status === "final" ? "selected" : ""}>${t("statusFinal")}</option>
            </select>

            <button type="button" class="btn btn-ghost btn-sm" id="resetScheduleFilterBtn">${t("resetFilters")}</button>
          </div>
        </div>
      </div>

      <div id="scheduleResultsHost"></div>
    `;

    panel.querySelectorAll("[data-sg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        scheduleFilter.group = btn.dataset.sg;
        scheduleFilter.court = "ALL";
        renderSchedule();
      });
    });

    panel.querySelectorAll("[data-sv]").forEach((btn) => {
      btn.addEventListener("click", () => {
        scheduleFilter.viewMode = btn.dataset.sv;
        renderSchedule();
      });
    });

    panel.querySelector("#addMatchBtn")?.addEventListener("click", () => openMatchFormModal(null));

    panel.querySelector("#scheduleSearchInput").addEventListener("input", (e) => {
      scheduleFilter.search = e.target.value;
      renderScheduleResultsOnly();
    });

    panel.querySelector("#scheduleTimeSelect").addEventListener("change", (e) => {
      scheduleFilter.time = e.target.value;
      renderScheduleResultsOnly();
    });

    panel.querySelector("#scheduleStatusSelect").addEventListener("change", (e) => {
      scheduleFilter.status = e.target.value;
      renderScheduleResultsOnly();
    });

    panel.querySelector("#resetScheduleFilterBtn").addEventListener("click", () => {
      scheduleFilter.group = "ALL";
      scheduleFilter.court = "ALL";
      scheduleFilter.time = "ALL";
      scheduleFilter.status = "ALL";
      scheduleFilter.search = "";
      renderSchedule();
    });

    renderScheduleResultsOnly();
  }

  // ============================================
  // TAB 3: STANDINGS (Zero horizontal scroll, zero verbose legend)
  // ============================================
  function renderStandings() {
    const panel = document.getElementById("panel-standings");
    const groupsToShow =
      standingsGroupFilter === "ALL"
        ? state.groups
        : state.groups.filter((g) => g.id === standingsGroupFilter);
    const cfg = state.config;
    const divs = getFinalDivisions();
    const divMap = new Map();
    for (const p of divs.gold.players) divMap.set(p.name, "gold");
    for (const p of divs.silver.players) divMap.set(p.name, "silver");
    const allVorrundeDone = state.matches.length > 0 && state.matches.every((m) => isValidFinal(getMatchResult(m.id)));

    const cardsHtml = groupsToShow
      .map((g) => {
        const data = computeStandingsForGroup(g.id);
        return `
          <div class="standing-card">
            <div class="standing-head head-${g.id}">
              <div>
                <h3>${lang === "de" ? g.nameDe : g.nameVi} · ${t("court")} ${g.court}</h3>
                <div class="standing-head-sub">${data.completedMatches}/${data.totalMatches} ${t("matchesCompletedLbl")}</div>
              </div>
              <button type="button" class="btn-link no-print" data-goto-group-sched="${g.id}">
                <span>${t("tabSchedule")}</span>
                ${ICONS.chevronRight}
              </button>
            </div>
            <table class="standings-table">
              <thead>
                <tr>
                  <th class="col-rank">${t("colRank")}</th>
                  <th class="col-player">${t("colPlayer")}</th>
                  <th class="col-num">${t("colPlayed")}</th>
                  <th class="col-pts">${t("colPts")}</th>
                  <th class="col-num col-pf">${t("colPF")}</th>
                  <th class="col-num col-pa">${t("colPA")}</th>
                  <th class="col-diff">${t("colDiff")}</th>
                  <th class="col-form">${t("colForm")}</th>
                  <th class="col-qual">${t("colQual")}</th>
                </tr>
              </thead>
              <tbody>
                ${data.rows
                  .map((r) => {
                    const divTag = data.completedMatches > 0 ? divMap.get(r.name) : null;
                    const inQualZone = Boolean(divTag);
                    const isCutoff = cfg.finalSeedingMode === "by-group" && r.rank === 4;
                    const diffCls = r.diff > 0 ? "diff-pos" : r.diff < 0 ? "diff-neg" : "diff-zero";
                    const diffStr = r.diff > 0 ? `+${r.diff}` : `${r.diff}`;
                    let qualCls = "provisional";
                    let qualTxt = t("provisional");
                    if (divTag === "gold") {
                      qualCls = "gold";
                      qualTxt = t("qualGold");
                    } else if (divTag === "silver") {
                      qualCls = "silver";
                      qualTxt = t("qualSilver");
                    } else if (allVorrundeDone) {
                      qualCls = "eliminated";
                      qualTxt = t("eliminated");
                    }

                    return `
                      <tr class="${inQualZone ? "qual-row" : ""} ${isCutoff ? "qual-cutoff" : ""}" data-open-player="${escapeHtml(r.name)}">
                        <td class="col-rank"><span class="rank-num ${r.rank === 1 && r.played > 0 ? "top-1" : inQualZone ? "top-qual" : ""}">${r.rank}</span></td>
                        <td class="col-player player-name-cell" title="${escapeHtml(r.name)}">${escapeHtml(r.name)}</td>
                        <td class="col-num">${r.played}</td>
                        <td class="col-pts pts-strong">${r.tablePts}</td>
                        <td class="col-num col-pf">${r.pf}</td>
                        <td class="col-num col-pa">${r.pa}</td>
                        <td class="col-diff ${diffCls}">${diffStr}</td>
                        <td class="col-form">
                          <div class="form-dots">
                            ${
                              r.form.length
                                ? r.form
                                    .slice(-5)
                                    .map((f) => `<span class="form-dot ${f}">${f === "W" ? t("winShort") : f === "D" ? t("drawShort") : t("lossShort")}</span>`)
                                    .join("")
                                : "–"
                            }
                          </div>
                        </td>
                        <td class="col-qual"><span class="qual-label ${qualCls}">${qualTxt}</span></td>
                      </tr>
                    `;
                  })
                  .join("")}
              </tbody>
            </table>
          </div>
        `;
      })
      .join("");

    panel.innerHTML = `
      <div class="toolbar no-print">
        <div class="toolbar-row">
          <div class="segmented">
            <button type="button" class="seg-filter-btn ${standingsGroupFilter === "ALL" ? "active" : ""}" data-stg="ALL">${t("all")}</button>
            ${state.groups
              .map(
                (g) => `
                <button type="button" class="seg-filter-btn ${standingsGroupFilter === g.id ? "active" : ""}" data-stg="${g.id}">
                  <span class="group-dot dot-${g.id}"></span>
                  <span>${isMobile ? g.id : `${t("group")} ${g.id}`}</span>
                </button>`
              )
              .join("")}
          </div>
        </div>
      </div>

      <div class="standings-grid ${standingsGroupFilter !== "ALL" ? "single-col" : ""}">${cardsHtml}</div>
    `;

    panel.querySelectorAll("[data-stg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        standingsGroupFilter = btn.dataset.stg;
        renderStandings();
      });
    });
  }

  // ============================================
  // TAB: FINALRUNDE (Gold 16 · Silber 24 · bis 15, +2, max 21)
  // ============================================
  function renderBracketMatchCard(divKey, mInfo, title, fallbackA, fallbackB, isFinalMatch) {
    const r = mInfo.res;
    const isFinal = isValidFinal(r);
    const isLive = r.status === "live";
    const winA = isFinal && r.s1 > r.s2;
    const winB = isFinal && r.s2 > r.s1;
    const canScore = isUnlocked && Boolean(mInfo.a) && Boolean(mInfo.b);
    const statusTxt = isFinal ? t("statusFinal") : isLive ? t("statusLive") : t("statusScheduled");
    const statusCls = isFinal ? "final" : isLive ? "live" : "scheduled";

    const renderSide = (team, fallback, score, isWin, isLose) => `
      <div class="bracket-side ${isWin ? "winner" : isLose ? "loser" : ""}">
        <div class="bracket-side-names">
          ${team ? `<span class="bracket-side-seed">${team.pairLabel}</span>${escapeHtml(formatTeamShort(team))}` : `<span style="color:var(--text-muted);">${escapeHtml(fallback)}</span>`}
        </div>
        <span class="bracket-side-score">${score !== null ? score : "–"}</span>
      </div>
    `;

    return `
      <div class="bracket-match ${divKey} ${isFinalMatch ? "is-final-match" : ""}">
        <div class="bracket-match-head">
          <span>${escapeHtml(title)}${mInfo.manual ? `<span class="bracket-manual-tag">${t("arrangeManualTag")}</span>` : ""}</span>
          <span class="status-text ${statusCls}">${isLive ? '<span class="live-dot"></span>' : ""}${statusTxt}</span>
        </div>
        ${renderSide(mInfo.a, fallbackA, r.s1, winA, winB)}
        ${renderSide(mInfo.b, fallbackB, r.s2, winB, winA)}
        ${
          (() => {
            const btns = [];
            if (canScore) {
              btns.push(`<button type="button" class="btn-score-action unlocked" data-edit-final="${divKey}:${mInfo.key}">
                  ${ICONS.edit}
                  <span>${isFinal || isLive ? t("editScore") : t("recordScore")}</span>
                </button>`);
            }
            if (isUnlocked) {
              btns.push(`<button type="button" class="btn-score-action" data-arrange-final="${divKey}:${mInfo.key}">${t("arrangeTeamsBtn")}</button>`);
            }
            return btns.length ? `<div class="bracket-match-foot">${btns.join("")}</div>` : "";
          })()
        }
      </div>
    `;
  }

  function renderFinals() {
    const panel = document.getElementById("panel-finals");
    const cfg = state.config;
    const divs = getFinalDivisions();

    const toolbarHtml = `
      <div class="toolbar no-print">
        <div class="toolbar-row">
          <div class="segmented">
            <button type="button" class="seg-filter-btn ${finalsViewMode === "gold" ? "active" : ""}" data-fv="gold">${t("goldRound")}</button>
            <button type="button" class="seg-filter-btn ${finalsViewMode === "silver" ? "active" : ""}" data-fv="silver">${t("silverRound")}</button>
            <button type="button" class="seg-filter-btn ${finalsViewMode === "overall" ? "active" : ""}" data-fv="overall">${t("overallRanking")}</button>
          </div>
          <div class="toolbar-right">
            <span class="finals-rule-bar">${t("ruleFinalShort", { t: cfg.finalTarget, m: cfg.finalMax })}</span>
            ${
              isUnlocked
                ? `<select id="finalsSeedingSelect" class="select-sm" aria-label="Seeding">
                    <option value="overall" ${cfg.finalSeedingMode === "overall" ? "selected" : ""}>${t("seedingOverall")}</option>
                    <option value="by-group" ${cfg.finalSeedingMode === "by-group" ? "selected" : ""}>${t("seedingByGroup")}</option>
                  </select>
                  <button type="button" class="btn btn-secondary btn-sm" id="finalsHideTabBtn">${t("hideFinalsTabBtn")}</button>
                  <button type="button" class="btn btn-secondary btn-sm" id="finalsResetArrangeBtn">${t("arrangeResetBtn")}</button>`
                : ""
            }
          </div>
        </div>
      </div>
    `;

    let bodyHtml = "";

    if (finalsViewMode === "overall") {
      const goldSet = new Set(divs.gold.players.map((p) => p.name));
      const silverSet = new Set(divs.silver.players.map((p) => p.name));
      bodyHtml = `
        <div class="standing-card">
          <div class="standing-head head-A">
            <h3>${t("overallRanking")}</h3>
            <span class="standing-head-sub">${divs.overall.length} ${t("statPlayers")}</span>
          </div>
          <table class="standings-table">
            <thead>
              <tr>
                <th class="col-rank">${t("colRank")}</th>
                <th class="col-player">${t("colPlayer")}</th>
                <th class="col-num col-grp-hide">${t("group")}</th>
                <th class="col-num">${t("colPlayed")}</th>
                <th class="col-pts">${t("colPts")}</th>
                <th class="col-num col-pf">${t("colPF")}</th>
                <th class="col-num col-pa">${t("colPA")}</th>
                <th class="col-diff">${t("colDiff")}</th>
                <th class="col-qual">${t("colQual")}</th>
              </tr>
            </thead>
            <tbody>
              ${divs.overall
                .map((r) => {
                  const isGold = goldSet.has(r.name);
                  const isSilver = silverSet.has(r.name);
                  const diffCls = r.diff > 0 ? "diff-pos" : r.diff < 0 ? "diff-neg" : "diff-zero";
                  const diffStr = r.diff > 0 ? `+${r.diff}` : `${r.diff}`;
                  const qCls = isGold ? "gold" : isSilver ? "silver" : "provisional";
                  const qTxt = isGold ? t("qualGold") : isSilver ? t("qualSilver") : "–";
                  const cutoff = r.overallRank === 16;
                  return `
                    <tr class="${cutoff ? "qual-cutoff" : ""}" data-open-player="${escapeHtml(r.name)}">
                      <td class="col-rank"><span class="rank-num ${isGold ? "top-1" : isSilver ? "top-qual" : ""}">${r.overallRank}</span></td>
                      <td class="col-player player-name-cell" title="${escapeHtml(r.name)}">${escapeHtml(r.name)}</td>
                      <td class="col-num col-grp-hide">${r.group}</td>
                      <td class="col-num">${r.played}</td>
                      <td class="col-pts pts-strong">${r.tablePts}</td>
                      <td class="col-num col-pf">${r.pf}</td>
                      <td class="col-num col-pa">${r.pa}</td>
                      <td class="col-diff ${diffCls}">${diffStr}</td>
                      <td class="col-qual"><span class="qual-label ${qCls}">${qTxt}</span></td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      `;
    } else {
      const div = finalsViewMode === "silver" ? divs.silver : divs.gold;
      const bracket = resolveBracket(div.key, div.teams);

      const renderTeamPlayer = (p, seedLabel) => {
        if (!p) return `<div class="final-team-player"><span class="ft-seed">${seedLabel}</span><span class="ft-name" style="color:var(--text-muted);">–</span></div>`;
        return `
          <div class="final-team-player" data-open-player="${escapeHtml(p.name)}" title="${escapeHtml(p.name)}">
            <span class="ft-seed">${seedLabel}</span>
            <span class="ft-name">${escapeHtml(p.name)}</span>
          </div>
        `;
      };

      const isSilverBracket = div.teams.length >= 12;
      const qfCards = [
        renderBracketMatchCard(div.key, bracket.qf1, `${t("quarterfinalLabel")} 1`, "T1", isSilverBracket ? `${t("winnerOf")} ${t("round1Label")} 1` : "T8", false),
        renderBracketMatchCard(div.key, bracket.qf2, `${t("quarterfinalLabel")} 2`, "T4", isSilverBracket ? `${t("winnerOf")} ${t("round1Label")} 2` : "T5", false),
        renderBracketMatchCard(div.key, bracket.qf3, `${t("quarterfinalLabel")} 3`, "T2", isSilverBracket ? `${t("winnerOf")} ${t("round1Label")} 3` : "T7", false),
        renderBracketMatchCard(div.key, bracket.qf4, `${t("quarterfinalLabel")} 4`, "T3", isSilverBracket ? `${t("winnerOf")} ${t("round1Label")} 4` : "T6", false)
      ];

      bodyHtml = `
        <div class="finals-division-card">
          <div class="finals-head ${div.key}">
            <h2>${div.label}</h2>
            <span class="finals-head-meta">${t("ruleFinalShort", { t: cfg.finalTarget, m: cfg.finalMax })}</span>
          </div>

          <div class="finals-body">
            <div>
              <h4 class="player-section-title">${t("finalsTeamsTitle")} ${div.teams.map((tm) => tm.pairLabel).join(" · ")}</h4>
              <div class="finals-teams-grid">
                ${div.teams
                  .map(
                    (tm) => `
                    <div class="final-team-card ${div.key}">
                      <div class="final-team-pair">${t("pairLabel")} ${tm.id.slice(1)} · ${tm.pairLabel}</div>
                      ${renderTeamPlayer(tm.p1, tm.seed1)}
                      ${renderTeamPlayer(tm.p2, tm.seed2)}
                    </div>`
                  )
                  .join("")}
              </div>
            </div>

            <div class="bracket-grid">
              ${
                isSilverBracket
                  ? `<div class="bracket-col">
                      <div class="bracket-col-title">${t("round1Label")}</div>
                      ${renderBracketMatchCard(div.key, bracket.r1, `${t("round1Label")} 1`, "T8", "T9", false)}
                      ${renderBracketMatchCard(div.key, bracket.r2, `${t("round1Label")} 2`, "T5", "T12", false)}
                      ${renderBracketMatchCard(div.key, bracket.r3, `${t("round1Label")} 3`, "T7", "T10", false)}
                      ${renderBracketMatchCard(div.key, bracket.r4, `${t("round1Label")} 4`, "T6", "T11", false)}
                    </div>`
                  : ""
              }
              <div class="bracket-col">
                <div class="bracket-col-title">${t("quarterfinalLabel")}</div>
                ${qfCards.join("")}
              </div>
              <div class="bracket-col">
                <div class="bracket-col-title">${t("semifinalLabel")}</div>
                ${renderBracketMatchCard(div.key, bracket.sf1, `${t("semifinalLabel")} 1`, `${t("winnerOf")} ${t("quarterfinalLabel")} 1`, `${t("winnerOf")} ${t("quarterfinalLabel")} 2`, false)}
                ${renderBracketMatchCard(div.key, bracket.sf2, `${t("semifinalLabel")} 2`, `${t("winnerOf")} ${t("quarterfinalLabel")} 3`, `${t("winnerOf")} ${t("quarterfinalLabel")} 4`, false)}
              </div>
              <div class="bracket-col">
                <div class="bracket-col-title">${t("finalMatchLabel")} · ${t("thirdPlaceLabel")}</div>
                ${renderBracketMatchCard(div.key, bracket.final, t("finalMatchLabel"), `${t("winnerOf")} ${t("semifinalLabel")} 1`, `${t("winnerOf")} ${t("semifinalLabel")} 2`, true)}
                ${renderBracketMatchCard(div.key, bracket.third, t("thirdPlaceLabel"), `${t("loserOf")} ${t("semifinalLabel")} 1`, `${t("loserOf")} ${t("semifinalLabel")} 2`, false)}
              </div>
            </div>

            ${
              bracket.podium.first || bracket.podium.third
                ? `<div class="podium-row">
                    <div class="podium-box ${div.key} place-1">
                      <div class="podium-place">${t("place1")}</div>
                      <div class="podium-names">${escapeHtml(formatTeamShort(bracket.podium.first))}</div>
                    </div>
                    <div class="podium-box ${div.key}">
                      <div class="podium-place">${t("place2")}</div>
                      <div class="podium-names">${escapeHtml(formatTeamShort(bracket.podium.second))}</div>
                    </div>
                    <div class="podium-box ${div.key}">
                      <div class="podium-place">${t("place3")}</div>
                      <div class="podium-names">${escapeHtml(formatTeamShort(bracket.podium.third))}</div>
                    </div>
                  </div>`
                : ""
            }
          </div>
        </div>
      `;
    }

    panel.innerHTML = toolbarHtml + bodyHtml;

    panel.querySelectorAll("[data-fv]").forEach((btn) => {
      btn.addEventListener("click", () => {
        finalsViewMode = btn.dataset.fv;
        renderFinals();
      });
    });

    panel.querySelector("#finalsSeedingSelect")?.addEventListener("change", (e) => {
      state.config.finalSeedingMode = e.target.value;
      saveState();
      renderAll();
    });

    panel.querySelector("#finalsHideTabBtn")?.addEventListener("click", () => {
      state.config.hideFinalsTab = true;
      saveState();
      showToast(t("finalsTabHiddenToast"));
      switchTab("overview");
    });

    panel.querySelector("#finalsResetArrangeBtn")?.addEventListener("click", () => {
      showConfirm(t("arrangeResetConfirm"), () => {
        state.finalsOverrides = { gold: {}, silver: {} };
        saveState();
        renderAll();
        showToast(t("arrangeResetToast"));
      });
    });
  }

  // ============================================
  // TAB 4: PLAYERS DIRECTORY (with Admin CRUD)
  // ============================================
  function renderPlayersListOnly() {
    const host = document.getElementById("playersListHost");
    if (!host) return;
    const q = normalizeText(playersFilter.search);

    const allPlayers = [];
    for (const g of state.groups) {
      if (playersFilter.group !== "ALL" && g.id !== playersFilter.group) continue;
      const st = computeStandingsForGroup(g.id);
      for (const row of st.rows) {
        if (q && !normalizeText(row.name).includes(q)) continue;
        allPlayers.push({ ...row, court: g.court });
      }
    }

    if (allPlayers.length === 0) {
      host.innerHTML = `<div class="empty-state">${t("noMatchesFound")}</div>`;
      return;
    }

    host.innerHTML = `
      <div class="players-grid">
        ${allPlayers
          .map(
            (p) => `
            <div class="player-card" data-open-player="${escapeHtml(p.name)}">
              <div class="player-card-top">
                <div class="player-avatar avatar-${p.group}">${escapeHtml(getInitials(p.name))}</div>
                <div class="player-card-info">
                  <div class="player-card-name" title="${escapeHtml(p.name)}">${escapeHtml(p.name)}</div>
                  <div class="player-card-meta">
                    <span class="group-dot dot-${p.group}"></span>
                    <span>${t("group")} ${p.group} · #${p.rank}</span>
                  </div>
                </div>
                ${
                  isUnlocked
                    ? `<div class="player-card-actions">
                        <button type="button" class="btn-mini-icon" data-edit-player="${escapeHtml(p.name)}" data-player-group="${p.group}" title="${t("edit")}" aria-label="${t("edit")}">${ICONS.edit}</button>
                        <button type="button" class="btn-mini-icon danger" data-del-player="${escapeHtml(p.name)}" data-player-group="${p.group}" title="${t("deletePlayer")}" aria-label="${t("deletePlayer")}">${ICONS.trash}</button>
                      </div>`
                    : ""
                }
              </div>
              <div class="player-card-stats">
                <div>
                  <div class="pc-val">${p.tablePts}</div>
                  <div class="pc-lbl">${t("colPts")}</div>
                </div>
                <div>
                  <div class="pc-val">${p.wins}-${p.draws}-${p.losses}</div>
                  <div class="pc-lbl">${t("recordWDL")}</div>
                </div>
                <div>
                  <div class="pc-val">${p.played}</div>
                  <div class="pc-lbl">${p.diff > 0 ? "+" + p.diff : p.diff}</div>
                </div>
              </div>
            </div>`
          )
          .join("")}
      </div>
    `;
  }

  function renderPlayers() {
    const panel = document.getElementById("panel-players");
    const total = getAllPlayersCount();

    panel.innerHTML = `
      <div class="toolbar no-print">
        <div class="toolbar-row">
          <div class="segmented">
            <button type="button" class="seg-filter-btn ${playersFilter.group === "ALL" ? "active" : ""}" data-pg="ALL">${isMobile ? t("all") : `${t("all")} (${total})`}</button>
            ${state.groups
              .map(
                (g) => `
                <button type="button" class="seg-filter-btn ${playersFilter.group === g.id ? "active" : ""}" data-pg="${g.id}">
                  <span class="group-dot dot-${g.id}"></span>
                  <span>${isMobile ? g.id : `${t("group")} ${g.id} (${g.players.length})`}</span>
                </button>`
              )
              .join("")}
          </div>

          <div class="toolbar-right">
            <div class="search-wrap">
              ${ICONS.search}
              <input type="text" id="playersSearchInput" class="search-input" value="${escapeHtml(playersFilter.search)}" placeholder="${t("searchPlayerPh")}" />
            </div>
            ${
              isUnlocked
                ? `<button type="button" class="btn btn-primary btn-sm" id="addPlayerBtn">${ICONS.plus}<span>${t("addPlayer")}</span></button>`
                : ""
            }
          </div>
        </div>
      </div>
      <div id="playersListHost"></div>
    `;

    panel.querySelectorAll("[data-pg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playersFilter.group = btn.dataset.pg;
        renderPlayers();
      });
    });

    panel.querySelector("#addPlayerBtn")?.addEventListener("click", () => openPlayerFormModal(null, null));

    panel.querySelector("#playersSearchInput").addEventListener("input", (e) => {
      playersFilter.search = e.target.value;
      renderPlayersListOnly();
    });

    renderPlayersListOnly();
  }

  // ============================================
  // TAB 5: ADMIN (Only visible in Admin mode)
  // ============================================
  function renderAdmin() {
    const panel = document.getElementById("panel-admin");
    if (!isUnlocked) {
      panel.innerHTML = "";
      return;
    }

    const cfg = state.config;
    const meta = state.meta;

    panel.innerHTML = `
      <div class="admin-grid">
        <div class="admin-card">
          <h3>${t("adminSettingsTitle")}</h3>
          <form id="adminMetaForm">
            <div class="field">
              <label for="metaTitleInput">${t("fieldTitle")}</label>
              <input type="text" id="metaTitleInput" value="${escapeHtml(meta.title)}" required />
            </div>
            <div class="form-grid-2">
              <div class="field">
                <label for="metaDateInput">${t("fieldDate")}</label>
                <input type="text" id="metaDateInput" value="${escapeHtml(meta.dateLabel)}" required />
              </div>
              <div class="field">
                <label for="metaTimeInput">${t("fieldTime")}</label>
                <input type="text" id="metaTimeInput" value="${escapeHtml(meta.timeRange)}" required />
              </div>
            </div>
            <div class="field">
              <label for="metaLocInput">${t("fieldLocation")}</label>
              <input type="text" id="metaLocInput" value="${escapeHtml(meta.location)}" required />
            </div>
            <button type="submit" class="btn btn-primary btn-sm">${t("saveInfo")}</button>
          </form>
        </div>

        <div class="admin-card">
          <h3>${t("adminRulesTitle")}</h3>
          <form id="adminRulesForm">
            <div class="form-grid-3">
              <div class="field">
                <label for="ruleWinInput">${t("winPts")}</label>
                <input type="number" id="ruleWinInput" min="0" max="10" value="${cfg.winPoints}" required />
              </div>
              <div class="field">
                <label for="ruleDrawInput">${t("drawPts")}</label>
                <input type="number" id="ruleDrawInput" min="0" max="10" value="${cfg.drawPoints}" required />
              </div>
              <div class="field">
                <label for="ruleLossInput">${t("lossPts")}</label>
                <input type="number" id="ruleLossInput" min="0" max="10" value="${cfg.lossPoints}" required />
              </div>
            </div>
            <div class="form-grid-2">
              <div class="field">
                <label for="ruleVorrundeTarget">${t("vorrundeTargetLbl")}</label>
                <input type="number" id="ruleVorrundeTarget" min="1" max="50" value="${cfg.vorrundeTarget}" required />
              </div>
              <div class="field">
                <label for="ruleVorrundeMax">${t("vorrundeMaxLbl")}</label>
                <input type="number" id="ruleVorrundeMax" min="1" max="50" value="${cfg.vorrundeMax}" required />
              </div>
            </div>
            <div class="form-grid-2">
              <div class="field">
                <label for="ruleFinalTarget">${t("finalTargetLbl")}</label>
                <input type="number" id="ruleFinalTarget" min="1" max="50" value="${cfg.finalTarget}" required />
              </div>
              <div class="field">
                <label for="ruleFinalMax">${t("finalMaxLbl")}</label>
                <input type="number" id="ruleFinalMax" min="1" max="50" value="${cfg.finalMax}" required />
              </div>
            </div>
            <div class="field">
              <label for="ruleSeedingMode">${t("seedingModeLabel")}</label>
              <select id="ruleSeedingMode">
                <option value="overall" ${cfg.finalSeedingMode === "overall" ? "selected" : ""}>${t("seedingOverall")}</option>
                <option value="by-group" ${cfg.finalSeedingMode === "by-group" ? "selected" : ""}>${t("seedingByGroup")}</option>
              </select>
            </div>
            <label class="field-check">
              <input type="checkbox" id="ruleStrictScoring" ${cfg.strictScoring ? "checked" : ""} />
              <span>${t("strictScoringLabel")}</span>
            </label>
            <label class="field-check">
              <input type="checkbox" id="ruleAllowDraws" ${cfg.allowDraws ? "checked" : ""} />
              <span>${t("allowDrawsLabel")}</span>
            </label>
            <label class="field-check">
              <input type="checkbox" id="ruleHideFinalsTab" ${cfg.hideFinalsTab ? "checked" : ""} />
              <span>${t("hideFinalsTabLabel")}</span>
            </label>
            <button type="submit" class="btn btn-primary btn-sm">${t("saveRules")}</button>
          </form>
        </div>

        ${
          isSuperAdmin()
            ? `
        <div class="admin-card">
          <h3>${t("adminSecurityTitle")}</h3>
          <div class="btn-row">
            <button type="button" class="btn btn-primary btn-sm" id="openChangePwBtn">${t("changePwBtn")}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="adminLockNowBtn">Logout</button>
          </div>
        </div>

        <div class="admin-card">
          <h3>${t("adminDataTitle")}</h3>
          <div class="btn-row">
            <button type="button" class="btn btn-secondary btn-sm" id="exportJsonBtn">${t("exportJson")}</button>
            <label class="btn btn-secondary btn-sm">
              ${t("importJson")}
              <input type="file" id="importJsonInput" accept=".json,application/json" style="display:none;" />
            </label>
            <button type="button" class="btn btn-secondary btn-sm" id="exportStandingsAdminBtn">${t("exportStandingsCsv")}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="exportScheduleAdminBtn">${t("exportScheduleCsv")}</button>
            <button type="button" class="btn btn-danger-ghost btn-sm" id="resetScoresBtn">${t("resetScores")}</button>
            <button type="button" class="btn btn-danger-ghost btn-sm" id="resetSeedBtn">${t("resetAllSeed")}</button>
          </div>
        </div>`
            : ""
        }

        <div class="admin-card full">
          <h3>${t("auditTitle")}</h3>
          <div class="audit-list">
            ${
              state.audit.length
                ? state.audit
                    .slice(0, 40)
                    .map(
                      (item) => `
                      <div class="audit-item">
                        <span>${escapeHtml(item.text)}</span>
                        <span class="audit-time">${formatAuditTime(item.ts)}</span>
                      </div>`
                    )
                    .join("")
                : `<div class="empty-state" style="border:0;">${t("auditEmpty")}</div>`
            }
          </div>
        </div>
      </div>
    `;

    panel.querySelector("#adminMetaForm").addEventListener("submit", (e) => {
      e.preventDefault();
      state.meta.title = document.getElementById("metaTitleInput").value.trim() || SEED.meta.title;
      state.meta.dateLabel = document.getElementById("metaDateInput").value.trim() || SEED.meta.dateLabel;
      state.meta.timeRange = document.getElementById("metaTimeInput").value.trim() || SEED.meta.timeRange;
      state.meta.location = document.getElementById("metaLocInput").value.trim() || SEED.meta.location;
      saveState();
      renderAll();
      showToast(t("infoSavedToast"));
    });

    panel.querySelector("#adminRulesForm").addEventListener("submit", (e) => {
      e.preventDefault();
      state.config.winPoints = Math.max(0, parseInt(document.getElementById("ruleWinInput").value, 10) || 0);
      state.config.drawPoints = Math.max(0, parseInt(document.getElementById("ruleDrawInput").value, 10) || 0);
      state.config.lossPoints = Math.max(0, parseInt(document.getElementById("ruleLossInput").value, 10) || 0);
      state.config.vorrundeTarget = Math.max(1, parseInt(document.getElementById("ruleVorrundeTarget").value, 10) || 11);
      state.config.vorrundeMax = Math.max(state.config.vorrundeTarget, parseInt(document.getElementById("ruleVorrundeMax").value, 10) || 15);
      state.config.finalTarget = Math.max(1, parseInt(document.getElementById("ruleFinalTarget").value, 10) || 15);
      state.config.finalMax = Math.max(state.config.finalTarget, parseInt(document.getElementById("ruleFinalMax").value, 10) || 21);
      state.config.finalSeedingMode = document.getElementById("ruleSeedingMode").value;
      state.config.strictScoring = document.getElementById("ruleStrictScoring").checked;
      state.config.allowDraws = document.getElementById("ruleAllowDraws").checked;
      state.config.hideFinalsTab = document.getElementById("ruleHideFinalsTab").checked;
      saveState();
      renderAll();
      showToast(t("rulesSavedToast"));
    });

    if (isSuperAdmin()) {
      panel.querySelector("#openChangePwBtn")?.addEventListener("click", () => {
        document.getElementById("changePwError").textContent = "";
        document.getElementById("changePwForm").reset();
        openModal("changePwModal");
      });

      panel.querySelector("#adminLockNowBtn")?.addEventListener("click", lockAdmin);
      panel.querySelector("#exportJsonBtn")?.addEventListener("click", exportJSON);
      panel.querySelector("#exportStandingsAdminBtn")?.addEventListener("click", exportStandingsCSV);
      panel.querySelector("#exportScheduleAdminBtn")?.addEventListener("click", exportScheduleCSV);

      panel.querySelector("#importJsonInput")?.addEventListener("change", (e) => {
        if (!isSuperAdmin()) return;
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result));
            if (!parsed || typeof parsed !== "object" || !parsed.results) throw new Error("bad");
            const cleanParsed = stripCredentialFields(parsed);
            state = {
              ...createDefaultState(),
              ...cleanParsed,
              meta: { ...clone(SEED.meta), ...(cleanParsed.meta || {}) },
              config: { ...clone(SEED.config), ...(cleanParsed.config || {}) },
              groups: Array.isArray(cleanParsed.groups) && cleanParsed.groups.length ? cleanParsed.groups : clone(SEED.groups),
              matches: Array.isArray(cleanParsed.matches) ? cleanParsed.matches : clone(SEED.matches)
            };
            saveState();
            renderAll();
            showToast(t("importSuccess"));
          } catch {
            showToast(t("importInvalid"), { error: true });
          }
        };
        reader.readAsText(file);
        e.target.value = "";
      });

      panel.querySelector("#resetScoresBtn")?.addEventListener("click", () => {
        if (!isSuperAdmin()) return;
        showConfirm(t("resetConfirmMsg"), () => {
          if (!isSuperAdmin()) return;
          state.results = {};
          state.finals = createDefaultFinals();
          pushAudit(null, lang === "de" ? "Ergebnisse gelöscht" : "Xóa toàn bộ tỷ số");
          saveState();
          renderAll();
          showToast(t("resetDoneToast"));
        });
      });

      panel.querySelector("#resetSeedBtn")?.addEventListener("click", () => {
        if (!isSuperAdmin()) return;
        showConfirm(t("resetSeedConfirmMsg"), () => {
          if (!isSuperAdmin()) return;
          state = createDefaultState();
          state.lang = lang;
          pushAudit(null, lang === "de" ? "PDF-Original geladen" : "Khôi phục dữ liệu gốc");
          saveState();
          renderAll();
          showToast(t("resetSeedDoneToast"));
        });
      });
    }
  }

  // ============================================
  // PLAYER CRUD MODAL
  // ============================================
  function openPlayerFormModal(playerName, groupId) {
    requireAdmin(() => {
      const isEdit = Boolean(playerName);
      document.getElementById("playerFormTitle").textContent = isEdit ? t("editPlayer") : t("addPlayer");
      document.getElementById("pfOrigName").value = playerName || "";
      document.getElementById("pfOrigGroup").value = groupId || "";
      document.getElementById("playerFormError").textContent = "";

      const defaultGroup = groupId || (playersFilter.group !== "ALL" ? playersFilter.group : "A");
      const g = getGroupObj(defaultGroup);
      const existing = isEdit && g ? g.players.find((p) => p.name === playerName) : null;

      document.getElementById("pfName").value = existing ? existing.name : "";
      document.getElementById("pfGroup").value = defaultGroup;
      document.getElementById("pfSeed").value = existing ? existing.seed : (g ? g.players.length + 1 : 1);
      document.getElementById("deletePlayerBtn").style.display = isEdit ? "" : "none";

      openModal("playerFormModal");
      setTimeout(() => document.getElementById("pfName").focus(), 60);
    });
  }

  function confirmDeletePlayer(playerName, groupId) {
    requireAdmin(() => {
      const affected = state.matches.filter((m) => m.team1.includes(playerName) || m.team2.includes(playerName));
      showConfirm(t("playerDeleteConfirm", { name: playerName, n: affected.length }), () => {
        const g = getGroupObj(groupId);
        if (g) g.players = g.players.filter((p) => p.name !== playerName);
        const affectedIds = new Set(affected.map((m) => m.id));
        state.matches = state.matches.filter((m) => !affectedIds.has(m.id));
        for (const id of affectedIds) delete state.results[id];
        pushAudit(null, `${t("playerDeleted")}: ${playerName}`);
        saveState();
        closeModal("playerFormModal");
        closeModal("playerModal");
        renderAll();
        showToast(t("playerDeleted"));
      });
    });
  }

  // ============================================
  // MATCH CRUD MODAL
  // ============================================
  function populateMatchPlayerSelects(groupId, selected = []) {
    const groupPlayers = (getGroupObj(groupId)?.players || []).map((p) => ({ name: p.name, group: groupId }));
    const otherPlayers = state.groups
      .filter((g) => g.id !== groupId)
      .flatMap((g) => g.players.map((p) => ({ name: p.name, group: g.id })));

    const buildOpts = (chosen) => {
      const main = groupPlayers
        .map((p) => `<option value="${escapeHtml(p.name)}" ${p.name === chosen ? "selected" : ""}>${escapeHtml(p.name)}</option>`)
        .join("");
      const others = otherPlayers
        .map((p) => `<option value="${escapeHtml(p.name)}" ${p.name === chosen ? "selected" : ""}>${escapeHtml(p.name)} (${p.group})</option>`)
        .join("");
      return main + (others ? `<optgroup label="---">${others}</optgroup>` : "");
    };

    ["mfT1A", "mfT1B", "mfT2A", "mfT2B"].forEach((id, i) => {
      document.getElementById(id).innerHTML = buildOpts(selected[i] || (groupPlayers[i]?.name ?? ""));
    });
  }

  function openMatchFormModal(matchId, prefill = null) {
    requireAdmin(() => {
      const isEdit = matchId !== null && matchId !== undefined;
      const m = isEdit ? state.matches.find((x) => x.id === Number(matchId)) : null;

      document.getElementById("matchFormTitle").textContent = isEdit ? `${t("editMatch")} #${m.id}` : t("addMatch");
      document.getElementById("matchFormOrigId").value = isEdit ? String(m.id) : "";
      document.getElementById("matchFormError").textContent = "";

      const courtDefault = isEdit ? m.court : prefill?.court ?? (scheduleFilter.court !== "ALL" ? Number(scheduleFilter.court) : 1);
      const grpByCourt = state.groups.find((g) => Number(g.court) === Number(courtDefault));
      const groupDefault = isEdit ? m.group : (scheduleFilter.group !== "ALL" ? scheduleFilter.group : grpByCourt?.id || "A");

      document.getElementById("mfId").value = isEdit ? m.id : getNextMatchId();
      document.getElementById("mfStart").value = isEdit ? m.start : prefill?.start || "14:15";
      document.getElementById("mfEnd").value = isEdit ? m.end : prefill?.end || "14:30";
      document.getElementById("mfGroup").value = groupDefault;
      document.getElementById("mfCourt").value = String(courtDefault);

      const sel = isEdit ? [...m.team1, ...m.team2] : [];
      populateMatchPlayerSelects(groupDefault, sel);
      document.getElementById("deleteMatchBtn").style.display = isEdit ? "" : "none";

      openModal("matchFormModal");
    });
  }

  // ============================================
  // SCORE ENTRY MODAL
  // ============================================
  let modalStatus = "final";

  function updateScoreModalVisuals() {
    document.querySelectorAll(".seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.status === modalStatus);
    });
    const v1 = parseInt(document.getElementById("scoreInput1").value, 10);
    const v2 = parseInt(document.getElementById("scoreInput2").value, 10);
    const hasBoth = !Number.isNaN(v1) && !Number.isNaN(v2);
    document.getElementById("sbTeam1Side").classList.toggle("is-leading", hasBoth && v1 > v2);
    document.getElementById("sbTeam2Side").classList.toggle("is-leading", hasBoth && v2 > v1);
  }

  function setQuickScoreChips(vals) {
    [1, 2].forEach((team) => {
      const box = document.getElementById(`sbQuick${team}`);
      if (!box) return;
      box.innerHTML = vals
        .map((v) => `<button type="button" class="quick-chip tabular" data-set-team="${team}" data-val="${v}">${v}</button>`)
        .join("");
      box.querySelectorAll(".quick-chip").forEach((b) => {
        b.addEventListener("click", () => {
          document.getElementById(`scoreInput${b.dataset.setTeam}`).value = b.dataset.val;
          updateScoreModalVisuals();
        });
      });
    });
  }

  function getActiveScoreRule() {
    const kind = document.getElementById("scoreMatchKind")?.value || "vorrunde";
    const isFinalStage = kind.startsWith("final:");
    const cfg = state.config;
    return {
      isFinalStage,
      target: isFinalStage ? cfg.finalTarget : cfg.vorrundeTarget,
      winBy: isFinalStage ? cfg.finalWinBy : cfg.vorrundeWinBy,
      maxCap: isFinalStage ? cfg.finalMax : cfg.vorrundeMax,
      allowDraws: isFinalStage ? false : cfg.allowDraws,
      strictScoring: cfg.strictScoring
    };
  }

  function applyScoreInputMax(maxCap) {
    const lim = state.config.strictScoring ? maxCap : 99;
    document.getElementById("scoreInput1").setAttribute("max", String(lim));
    document.getElementById("scoreInput2").setAttribute("max", String(lim));
  }

  function openScoreModal(matchId) {
    requireAdmin(() => {
      const m = state.matches.find((x) => x.id === Number(matchId));
      if (!m) return;
      const r = getMatchResult(m.id);
      const cfg = state.config;

      document.getElementById("scoreMatchKind").value = "vorrunde";
      document.getElementById("scoreMatchId").value = m.id;
      document.getElementById("editMatchFromScoreBtn").style.display = "";
      document.getElementById("scoreModalBadges").innerHTML = `
        <span class="group-dot dot-${m.group}"></span>
        <span>${t("group")} ${m.group}</span>
        <span class="meta-sep">·</span>
        <span>${t("court")} ${m.court}</span>
        <span class="meta-sep">·</span>
        <span>${m.start}–${m.end}</span>
        <span class="meta-sep">·</span>
        <span>${cfg.vorrundeTarget} (+${cfg.vorrundeWinBy}), max ${cfg.vorrundeMax}</span>
      `;
      document.getElementById("scoreModalTitle").textContent = lang === "de" ? `Match #${m.id}` : `Trận #${m.id}`;

      document.getElementById("sbTeam1Players").innerHTML = m.team1.map(escapeHtml).join("<br>");
      document.getElementById("sbTeam2Players").innerHTML = m.team2.map(escapeHtml).join("<br>");

      document.getElementById("scoreInput1").value = r.s1 !== null ? r.s1 : "";
      document.getElementById("scoreInput2").value = r.s2 !== null ? r.s2 : "";
      document.getElementById("scoreNoteInput").value = r.note || "";
      document.getElementById("scoreError").textContent = "";

      applyScoreInputMax(cfg.vorrundeMax);
      setQuickScoreChips([cfg.vorrundeTarget, cfg.vorrundeTarget + cfg.vorrundeWinBy, cfg.vorrundeMax]);
      modalStatus = r.status === "live" ? "live" : "final";
      updateScoreModalVisuals();
      openModal("scoreModal");
      setTimeout(() => document.getElementById("scoreInput1").focus(), 60);
    });
  }

  function openFinalScoreModal(divKey, slotKey) {
    requireAdmin(() => {
      const divs = getFinalDivisions();
      const div = divKey === "silver" ? divs.silver : divs.gold;
      const bracket = resolveBracket(div.key, div.teams);
      const mInfo = bracket[slotKey];
      if (!mInfo || !mInfo.a || !mInfo.b) return;
      const r = mInfo.res;
      const cfg = state.config;

      document.getElementById("scoreMatchKind").value = `final:${divKey}:${slotKey}`;
      document.getElementById("scoreMatchId").value = "";
      document.getElementById("editMatchFromScoreBtn").style.display = "none";

      const titleMap = {
        r1: `${t("round1Label")} 1`,
        r2: `${t("round1Label")} 2`,
        r3: `${t("round1Label")} 3`,
        r4: `${t("round1Label")} 4`,
        qf1: `${t("quarterfinalLabel")} 1`,
        qf2: `${t("quarterfinalLabel")} 2`,
        qf3: `${t("quarterfinalLabel")} 3`,
        qf4: `${t("quarterfinalLabel")} 4`,
        sf1: `${t("semifinalLabel")} 1`,
        sf2: `${t("semifinalLabel")} 2`,
        final: t("finalMatchLabel"),
        third: t("thirdPlaceLabel")
      };
      document.getElementById("scoreModalBadges").innerHTML = `
        <span>${div.label}</span>
        <span class="meta-sep">·</span>
        <span>${cfg.finalTarget} (+${cfg.finalWinBy}), max ${cfg.finalMax}</span>
      `;
      document.getElementById("scoreModalTitle").textContent = titleMap[slotKey] || slotKey;

      const renderTeamNames = (tm) => [tm.p1?.name || "–", tm.p2?.name || "–"].map(escapeHtml).join("<br>");
      document.getElementById("sbTeam1Players").innerHTML = renderTeamNames(mInfo.a);
      document.getElementById("sbTeam2Players").innerHTML = renderTeamNames(mInfo.b);

      document.getElementById("scoreInput1").value = r.s1 !== null ? r.s1 : "";
      document.getElementById("scoreInput2").value = r.s2 !== null ? r.s2 : "";
      document.getElementById("scoreNoteInput").value = r.note || "";
      document.getElementById("scoreError").textContent = "";

      applyScoreInputMax(cfg.finalMax);
      setQuickScoreChips([cfg.finalTarget, cfg.finalTarget + cfg.finalWinBy, cfg.finalMax]);
      modalStatus = r.status === "live" ? "live" : "final";
      updateScoreModalVisuals();
      openModal("scoreModal");
      setTimeout(() => document.getElementById("scoreInput1").focus(), 60);
    });
  }

  function slotLabel(slotKey) {
    if (/^r[1-4]$/.test(slotKey)) return `${t("round1Label")} ${slotKey.slice(1)}`;
    if (/^qf[1-4]$/.test(slotKey)) return `${t("quarterfinalLabel")} ${slotKey.slice(2)}`;
    if (/^sf[12]$/.test(slotKey)) return `${t("semifinalLabel")} ${slotKey.slice(2)}`;
    if (slotKey === "final") return t("finalMatchLabel");
    if (slotKey === "third") return t("thirdPlaceLabel");
    return slotKey;
  }

  let finalArrangeTarget = null;

  function openFinalArrangeModal(divKey, slotKey) {
    if (!isUnlocked) return;
    const div = getFinalDivisions()[divKey];
    if (!div) return;
    const bracket = resolveBracket(div.key, div.teams);
    const mInfo = bracket[slotKey];
    if (!mInfo) return;

    finalArrangeTarget = { divKey, slotKey };
    const optionHtml = [`<option value="">${escapeHtml(t("arrangeNone"))}</option>`]
      .concat(
        div.teams.map(
          (team) =>
            `<option value="${escapeHtml(team.id)}">${escapeHtml(`${team.id} · ${team.pairLabel} — ${formatTeamShort(team)}`)}</option>`
        )
      )
      .join("");
    const selA = document.getElementById("finalArrangeA");
    const selB = document.getElementById("finalArrangeB");
    selA.innerHTML = optionHtml;
    selB.innerHTML = optionHtml;

    const ov = state.finalsOverrides?.[divKey]?.[slotKey];
    selA.value = ov ? ov.a || "" : mInfo.a?.id || "";
    selB.value = ov ? ov.b || "" : mInfo.b?.id || "";

    document.getElementById("finalArrangeTitle").textContent = `${t("arrangeModalTitle")} · ${div.label} · ${slotLabel(slotKey)}`;
    document.getElementById("finalArrangeError").textContent = "";
    openModal("finalArrangeModal");
  }

  function saveFinalArrange() {
    if (!finalArrangeTarget) return;
    const { divKey, slotKey } = finalArrangeTarget;
    const a = document.getElementById("finalArrangeA").value || null;
    const b = document.getElementById("finalArrangeB").value || null;
    if (a && b && a === b) {
      document.getElementById("finalArrangeError").textContent = t("arrangeSameTeamErr");
      return;
    }
    if (!state.finalsOverrides) state.finalsOverrides = { gold: {}, silver: {} };
    if (!state.finalsOverrides[divKey]) state.finalsOverrides[divKey] = {};
    if (!a && !b) delete state.finalsOverrides[divKey][slotKey];
    else state.finalsOverrides[divKey][slotKey] = { a, b };
    saveState();
    closeModal("finalArrangeModal");
    renderAll();
    showToast(t("arrangeSavedToast"));
  }

  function autoFinalArrangeSlot() {
    if (!finalArrangeTarget) return;
    const { divKey, slotKey } = finalArrangeTarget;
    if (state.finalsOverrides?.[divKey]) delete state.finalsOverrides[divKey][slotKey];
    saveState();
    closeModal("finalArrangeModal");
    renderAll();
    showToast(t("arrangeAutoToast"));
  }

  // ============================================
  // PLAYER PROFILE MODAL
  // ============================================
  function openPlayerModal(playerName) {
    const group = findPlayerGroup(playerName);
    if (!group) return;
    const standing = computeStandingsForGroup(group.id);
    const pStats = standing.rows.find((r) => r.name === playerName);
    const matches = state.matches
      .filter((m) => m.team1.includes(playerName) || m.team2.includes(playerName))
      .sort((a, b) => a.start.localeCompare(b.start) || a.id - b.id);

    const winRate = pStats.played > 0 ? Math.round((pStats.wins / pStats.played) * 100) : 0;

    document.getElementById("playerModalBadges").innerHTML = `
      <span class="group-dot dot-${group.id}"></span>
      <span>${t("group")} ${group.id}</span>
      <span class="meta-sep">·</span>
      <span>${t("court")} ${group.court}</span>
      <span class="meta-sep">·</span>
      <span>${t("seedLabel")} ${pStats.seed}</span>
    `;
    document.getElementById("playerModalTitle").textContent = playerName;

    const editBtn = document.getElementById("editPlayerFromModalBtn");
    editBtn.style.display = isUnlocked ? "" : "none";
    editBtn.dataset.editName = playerName;
    editBtn.dataset.editGroup = group.id;

    const matchesHtml = matches
      .map((m) => {
        const inT1 = m.team1.includes(playerName);
        const myTeam = inT1 ? m.team1 : m.team2;
        const oppTeam = inT1 ? m.team2 : m.team1;
        const partner = myTeam.find((n) => n !== playerName);
        const r = getMatchResult(m.id);
        const isFinal = isValidFinal(r);
        const myScore = inT1 ? r.s1 : r.s2;
        const oppScore = inT1 ? r.s2 : r.s1;
        const won = isFinal && myScore > oppScore;
        const lost = isFinal && myScore < oppScore;
        const outcomeCls = isFinal ? (won ? "win" : lost ? "loss" : "draw") : r.status === "live" ? "live" : "scheduled";
        const cardOutcomeCls = isFinal ? (won ? "is-final" : lost ? "is-loss" : "is-draw") : r.status === "live" ? "is-live" : "";

        return `
          <div class="match-card compact ${cardOutcomeCls}">
            <div class="match-meta-row">
              <div class="match-meta-left">
                <span class="meta-id">#${m.id}</span>
                <span class="meta-sep">·</span>
                <span>${m.start}–${m.end}</span>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <span class="status-text ${outcomeCls}">
                  ${isFinal ? (won ? t("winShort") : lost ? t("lossShort") : t("drawShort")) : r.status === "live" ? t("statusLive") : t("statusScheduled")}
                </span>
                ${
                  isUnlocked
                    ? `<button type="button" class="btn-score-action unlocked" data-edit-match="${m.id}">
                        ${ICONS.edit}
                        <span>${isFinal || r.status === "live" ? t("editScore") : t("recordScore")}</span>
                      </button>`
                    : ""
                }
              </div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:13px;">
              <div>
                <div style="color:var(--text-primary);font-weight:500;">${t("withPartner")}: ${escapeHtml(partner || "–")}</div>
                <div style="color:var(--text-muted);">${t("vsOpponents")}: ${oppTeam.map(escapeHtml).join(" · ")}</div>
              </div>
              <div class="score-center">
                <span class="score-val ${won ? "win" : lost ? "lose" : isFinal ? "draw" : ""}">${myScore !== null ? myScore : "–"}</span>
                <span class="score-sep">:</span>
                <span class="score-val">${oppScore !== null ? oppScore : "–"}</span>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    document.getElementById("playerModalBody").innerHTML = `
      <div class="player-stats-strip">
        <div class="p-stat-box">
          <div class="p-stat-val">#${pStats.rank}</div>
          <div class="p-stat-lbl">${t("colRank")}</div>
        </div>
        <div class="p-stat-box">
          <div class="p-stat-val">${pStats.tablePts}</div>
          <div class="p-stat-lbl">${t("colPts")}</div>
        </div>
        <div class="p-stat-box">
          <div class="p-stat-val">${pStats.wins}-${pStats.draws}-${pStats.losses}</div>
          <div class="p-stat-lbl">${t("recordWDL")}</div>
        </div>
        <div class="p-stat-box">
          <div class="p-stat-val">${pStats.diff > 0 ? "+" + pStats.diff : pStats.diff}</div>
          <div class="p-stat-lbl">${pStats.pf}:${pStats.pa}</div>
        </div>
        <div class="p-stat-box">
          <div class="p-stat-val">${winRate}%</div>
          <div class="p-stat-lbl">${t("winRate")}</div>
        </div>
      </div>

      <h4 class="player-section-title">${t("personalSchedule")} (${matches.length})</h4>
      <div class="player-match-list">${matchesHtml || `<div class="empty-state">–</div>`}</div>
    `;

    document.getElementById("playerModal").dataset.currentPlayer = playerName;
    openModal("playerModal");
  }

  // ============================================
  // EXPORT HELPERS
  // ============================================
  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function csvCell(v) {
    const s = String(v ?? "");
    return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  function exportJSON() {
    downloadFile(
      `pickleball_backup_${state.meta.dateLabel.replace(/[^0-9a-zA-Z_-]/g, "_")}.json`,
      JSON.stringify({ exportedAt: new Date().toISOString(), ...stripCredentialFields(state) }, null, 2),
      "application/json;charset=utf-8"
    );
  }

  function exportStandingsCSV() {
    const lines = [
      ["Gruppe", "Platz", "Spieler", "Spiele", "Siege", "Unentschieden", "Niederlagen", "Tabellenpkt", "Nebenpunkte", "Gegenpunkte", "Differenz", "Status"].join(",")
    ];
    for (const g of state.groups) {
      const data = computeStandingsForGroup(g.id);
      for (const r of data.rows) {
        lines.push([g.id, r.rank, r.name, r.played, r.wins, r.draws, r.losses, r.tablePts, r.pf, r.pa, r.diff, r.qualStatus].map(csvCell).join(","));
      }
    }
    downloadFile("pickleball_standings.csv", "\uFEFF" + lines.join("\r\n"), "text/csv;charset=utf-8");
  }

  function exportScheduleCSV() {
    const lines = [
      ["Match", "Beginn", "Ende", "Court", "Gruppe", "Team1_A", "Team1_B", "Team2_A", "Team2_B", "Score1", "Score2", "Status", "Note"].join(",")
    ];
    const sorted = [...state.matches].sort((a, b) => a.start.localeCompare(b.start) || a.court - b.court || a.id - b.id);
    for (const m of sorted) {
      const r = getMatchResult(m.id);
      lines.push([m.id, m.start, m.end, m.court, m.group, m.team1[0], m.team1[1], m.team2[0], m.team2[1], r.s1 ?? "", r.s2 ?? "", r.status, r.note].map(csvCell).join(","));
    }
    downloadFile("pickleball_schedule_results.csv", "\uFEFF" + lines.join("\r\n"), "text/csv;charset=utf-8");
  }

  // ============================================
  // STANDALONE A4 PRINT REPORT GENERATOR
  // ============================================
  function getPrintOptions() {
    return {
      courtSheets: document.getElementById("prCourtSheets").checked,
      matrix: document.getElementById("prMatrix").checked,
      standings: document.getElementById("prStandings").checked,
      overall: document.getElementById("prOverall").checked,
      finals: document.getElementById("prFinals").checked,
      orientation: document.getElementById("prOrientation").value === "portrait" ? "portrait" : "landscape",
      blankBoxes: document.getElementById("prBlankBoxes").checked
    };
  }

  function buildPrintReportHtml(opts, forDownload = false) {
    const logoSrc = forDownload ? "assets/sgd-pickleball-logo.jpg" : new URL("assets/sgd-pickleball-logo.jpg", window.location.href).href;
    const timestamp = new Date().toLocaleString(lang === "de" ? "de-DE" : "vi-VN", {
      day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit"
    });
    const colorMap = { A: "#0B62B0", B: "#1B7A56", C: "#B85D19", D: "#4A569D" };
    const cfg = state.config;
    const divs = getFinalDivisions();
    const divMap = new Map();
    for (const p of divs.gold.players) divMap.set(p.name, "gold");
    for (const p of divs.silver.players) divMap.set(p.name, "silver");

    const sheetHeader = (sectionTitle, subRight) => `
      <div class="rp-header">
        <div class="rp-brand">
          <img src="${escapeHtml(logoSrc)}" alt="SG Dietzenbach Pickleball" />
          <div>
            <div class="rp-title">${escapeHtml(state.meta.title)}</div>
            <div class="rp-sub">${escapeHtml(state.meta.dateLabel)} · ${escapeHtml(state.meta.timeRange)} · ${escapeHtml(state.meta.location)}</div>
          </div>
        </div>
        <div class="rp-section-meta">
          <div class="rp-sec-title">${escapeHtml(sectionTitle)}</div>
          <div class="rp-sec-sub">${escapeHtml(subRight || `${t("prGeneratedAt")}: ${timestamp}`)}</div>
        </div>
      </div>
    `;

    const pages = [];

    if (opts.courtSheets) {
      for (const g of state.groups) {
        const items = state.matches
          .filter((m) => m.group === g.id)
          .sort((a, b) => a.start.localeCompare(b.start) || a.id - b.id);
        const rows = items
          .map((m) => {
            const r = getMatchResult(m.id);
            const hasScore = r.s1 !== null && r.s2 !== null;
            const win1 = hasScore && r.status === "final" && r.s1 > r.s2;
            const win2 = hasScore && r.status === "final" && r.s2 > r.s1;
            const s1Cell = hasScore
              ? `<span class="write-box filled${win1 ? " win" : ""}">${r.s1}</span>`
              : opts.blankBoxes ? `<span class="write-box"></span>` : "–";
            const s2Cell = hasScore
              ? `<span class="write-box filled${win2 ? " win" : ""}">${r.s2}</span>`
              : opts.blankBoxes ? `<span class="write-box"></span>` : "–";
            return `
              <tr>
                <td class="c-center b-id">#${m.id}</td>
                <td class="c-center tabular">${m.start}–${m.end}</td>
                <td>${escapeHtml(m.team1[0])}</td>
                <td>${escapeHtml(m.team1[1])}</td>
                <td class="c-center score-col">${s1Cell}</td>
                <td class="c-center colon">:</td>
                <td class="c-center score-col">${s2Cell}</td>
                <td>${escapeHtml(m.team2[0])}</td>
                <td>${escapeHtml(m.team2[1])}</td>
                <td class="note-col">${escapeHtml(r.note || "")}</td>
              </tr>`;
          })
          .join("");

        pages.push(`
          <section class="rp-page">
            ${sheetHeader(`${t("court")} ${g.court} · ${lang === "de" ? g.nameDe : g.nameVi}`, `${items.length} ${t("colPlayed")} · ${cfg.vorrundeTarget} (+${cfg.vorrundeWinBy}), max ${cfg.vorrundeMax}`)}
            <table class="rp-table court-table">
              <thead>
                <tr style="background:${colorMap[g.id] || "#044E8D"};">
                  <th style="width:44px;">#</th>
                  <th style="width:86px;">${t("slotHeader")}</th>
                  <th>${t("team1")} · A</th>
                  <th>${t("team1")} · B</th>
                  <th style="width:44px;"></th>
                  <th style="width:12px;"></th>
                  <th style="width:44px;"></th>
                  <th>${t("team2")} · A</th>
                  <th>${t("team2")} · B</th>
                  <th style="width:110px;">${t("matchNote")}</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </section>
        `);
      }
    }

    if (opts.matrix) {
      const slots = getTimeSlots();
      const courts = getCourts();
      const headCols = courts
        .map((c) => {
          const g = state.groups.find((x) => Number(x.court) === Number(c));
          return `<th style="background:${g ? colorMap[g.id] : "#044E8D"};">${t("court")} ${c}${g ? ` · ${t("group")} ${g.id}` : ""}</th>`;
        })
        .join("");

      const bodyRows = slots
        .map((slot) => {
          const tds = courts
            .map((c) => {
              const m = state.matches.find((x) => x.start === slot.start && Number(x.court) === Number(c));
              if (!m) return `<td class="mx-empty">–</td>`;
              const r = getMatchResult(m.id);
              const scoreTxt = r.s1 !== null && r.s2 !== null ? `${r.s1}:${r.s2}` : opts.blankBoxes ? "___ : ___" : "";
              return `
                <td class="mx-cell">
                  <div class="mx-top"><strong>#${m.id}</strong><span>${scoreTxt}</span></div>
                  <div class="mx-teams">
                    <div>${escapeHtml(m.team1[0])}<br>${escapeHtml(m.team1[1])}</div>
                    <div class="mx-vs">vs</div>
                    <div class="mx-right">${escapeHtml(m.team2[0])}<br>${escapeHtml(m.team2[1])}</div>
                  </div>
                </td>`;
            })
            .join("");
          return `
            <tr>
              <td class="mx-slot"><strong>${slot.start}–${slot.end}</strong><br><span>R${slot.index}</span></td>
              ${tds}
            </tr>`;
        })
        .join("");

      pages.push(`
        <section class="rp-page">
          ${sheetHeader(t("prMatrix"), `${state.matches.length} Spiele · ${t("prGeneratedAt")}: ${timestamp}`)}
          <table class="rp-table mx-table">
            <thead>
              <tr>
                <th style="width:72px;background:#044E8D;">${t("slotHeader")}</th>
                ${headCols}
              </tr>
            </thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </section>
      `);
    }

    if (opts.standings) {
      const groupCards = state.groups.map((g) => {
        const data = computeStandingsForGroup(g.id);
        const rows = data.rows
          .map((r) => {
            const divTag = data.completedMatches > 0 ? divMap.get(r.name) : null;
            const statusTxt = divTag === "gold" ? t("qualGold") : divTag === "silver" ? t("qualSilver") : t("provisional");
            const diffStr = r.diff > 0 ? `+${r.diff}` : `${r.diff}`;
            return `
              <tr class="${divTag ? "row-qual" : ""}">
                <td class="c-center"><strong>${r.rank}</strong></td>
                <td class="name-full">${escapeHtml(r.name)}</td>
                <td class="c-right">${r.played}</td>
                <td class="c-right">${r.wins}-${r.losses}</td>
                <td class="c-right"><strong>${r.tablePts}</strong></td>
                <td class="c-right">${r.pf}</td>
                <td class="c-right">${r.pa}</td>
                <td class="c-right">${diffStr}</td>
                <td class="c-center">${statusTxt}</td>
              </tr>`;
          })
          .join("");
        return `
          <div class="rp-group-block">
            <div class="rp-group-bar" style="background:${colorMap[g.id] || "#044E8D"};">
              <span>${lang === "de" ? g.nameDe : g.nameVi} · ${t("court")} ${g.court}</span>
              <span>${data.completedMatches}/${data.totalMatches} ${t("matchesCompletedLbl")}</span>
            </div>
            <table class="rp-table st-table">
              <thead>
                <tr>
                  <th style="width:36px;">${t("colRank")}</th>
                  <th style="text-align:left;">${lang === "de" ? "Spieler" : "Vận động viên"}</th>
                  <th style="width:46px;text-align:right;">${t("colPlayed")}</th>
                  <th style="width:52px;text-align:right;">${t("winShort")}-${t("lossShort")}</th>
                  <th style="width:54px;text-align:right;">${t("colPts")}</th>
                  <th style="width:50px;text-align:right;">${t("colPF")}</th>
                  <th style="width:50px;text-align:right;">${t("colPA")}</th>
                  <th style="width:54px;text-align:right;">${t("colDiff")}</th>
                  <th style="width:86px;">${lang === "de" ? "Status" : "Trạng thái"}</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>`;
      });

      for (let i = 0; i < groupCards.length; i += 2) {
        const pair = groupCards.slice(i, i + 2).join("");
        pages.push(`
          <section class="rp-page">
            ${sheetHeader(t("tabStandings"), `${t("prGeneratedAt")}: ${timestamp}`)}
            <div class="rp-stack">${pair}</div>
          </section>
        `);
      }
    }

    if (opts.overall) {
      const goldSet = new Set(divs.gold.players.map((p) => p.name));
      const silverSet = new Set(divs.silver.players.map((p) => p.name));
      const rows = divs.overall
        .map((r) => {
          const isG = goldSet.has(r.name);
          const isS = silverSet.has(r.name);
          const cls = r.overallRank === 16 ? "row-cutoff" : "";
          const stTxt = isG ? t("qualGold") : isS ? t("qualSilver") : "–";
          return `
            <tr class="${cls}">
              <td class="c-center"><strong>${r.overallRank}</strong></td>
              <td class="name-full">${escapeHtml(r.name)}</td>
              <td class="c-center">${r.group}</td>
              <td class="c-right">${r.played}</td>
              <td class="c-right"><strong>${r.tablePts}</strong></td>
              <td class="c-right">${r.pf}</td>
              <td class="c-right">${r.pa}</td>
              <td class="c-right">${r.diff > 0 ? `+${r.diff}` : r.diff}</td>
              <td class="c-center">${stTxt}</td>
            </tr>`;
        })
        .join("");

      pages.push(`
        <section class="rp-page">
          ${sheetHeader(t("overallRanking"), `${divs.overall.length} ${t("statPlayers")} · ${t("prGeneratedAt")}: ${timestamp}`)}
          <table class="rp-table ov-table">
            <thead>
              <tr style="background:#044E8D;">
                <th style="width:40px;">#</th>
                <th style="text-align:left;">${lang === "de" ? "Spieler" : "Vận động viên"}</th>
                <th style="width:52px;">${t("group")}</th>
                <th style="width:48px;text-align:right;">${t("colPlayed")}</th>
                <th style="width:56px;text-align:right;">${t("colPts")}</th>
                <th style="width:52px;text-align:right;">${t("colPF")}</th>
                <th style="width:52px;text-align:right;">${t("colPA")}</th>
                <th style="width:56px;text-align:right;">${t("colDiff")}</th>
                <th style="width:82px;">Status</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </section>
      `);
    }

    if (opts.finals) {
      const renderDivBlock = (div, colorHex) => {
        const br = resolveBracket(div.key, div.teams);
        const teamRow = (tm) => `
          <div class="rp-team-box">
            <div class="rp-team-lbl" style="color:${colorHex};">${t("pairLabel")} ${tm.id.slice(1)} (${tm.pairLabel})</div>
            <div>${tm.p1 ? `${tm.seed1}. ${escapeHtml(tm.p1.name)}` : "–"}</div>
            <div>${tm.p2 ? `${tm.seed2}. ${escapeHtml(tm.p2.name)}` : "–"}</div>
          </div>`;
        const matchRow = (lbl, mInfo, fbA, fbB) => {
          const r = mInfo.res;
          const hasSc = r.s1 !== null && r.s2 !== null;
          const w1 = hasSc && r.status === "final" && r.s1 > r.s2;
          const w2 = hasSc && r.status === "final" && r.s2 > r.s1;
          const sc = hasSc
            ? `<span class="write-box filled${w1 ? " win" : ""}">${r.s1}</span><span class="fx-colon">:</span><span class="write-box filled${w2 ? " win" : ""}">${r.s2}</span>`
            : opts.blankBoxes
            ? `<span class="write-box"></span><span class="fx-colon">:</span><span class="write-box"></span>`
            : "–";
          return `
            <tr>
              <td style="width:150px;"><strong>${escapeHtml(lbl)}</strong></td>
              <td>${mInfo.a ? `${mInfo.a.pairLabel} · ${escapeHtml(formatTeamShort(mInfo.a))}` : escapeHtml(fbA)}</td>
              <td class="c-center" style="width:104px;white-space:nowrap;">${sc}</td>
              <td>${mInfo.b ? `${mInfo.b.pairLabel} · ${escapeHtml(formatTeamShort(mInfo.b))}` : escapeHtml(fbB)}</td>
            </tr>`;
        };
        return `
          <div class="rp-group-block">
            <div class="rp-group-bar" style="background:${colorHex};">
              <span>${div.label}</span>
              <span>${t("ruleFinalShort", { t: cfg.finalTarget, m: cfg.finalMax })}</span>
            </div>
            <div class="rp-teams-row">${div.teams.map(teamRow).join("")}</div>
            <table class="rp-table" style="margin-top:8px;">
              <thead>
                <tr>
                  <th>${lang === "de" ? "Spiel" : "Trận"}</th>
                  <th style="text-align:left;">${t("team1")}</th>
                  <th>${lang === "de" ? "Ergebnis" : "Tỷ số"}</th>
                  <th style="text-align:left;">${t("team2")}</th>
                </tr>
              </thead>
              <tbody>
                ${
                  br.r1
                    ? `${matchRow(`${t("round1Label")} 1`, br.r1, "T8", "T9")}
                       ${matchRow(`${t("round1Label")} 2`, br.r2, "T5", "T12")}
                       ${matchRow(`${t("round1Label")} 3`, br.r3, "T7", "T10")}
                       ${matchRow(`${t("round1Label")} 4`, br.r4, "T6", "T11")}`
                    : ""
                }
                ${matchRow(`${t("quarterfinalLabel")} 1`, br.qf1, "T1", br.r1 ? `${t("winnerOf")} ${t("round1Label")} 1` : "T8")}
                ${matchRow(`${t("quarterfinalLabel")} 2`, br.qf2, "T4", br.r1 ? `${t("winnerOf")} ${t("round1Label")} 2` : "T5")}
                ${matchRow(`${t("quarterfinalLabel")} 3`, br.qf3, "T2", br.r1 ? `${t("winnerOf")} ${t("round1Label")} 3` : "T7")}
                ${matchRow(`${t("quarterfinalLabel")} 4`, br.qf4, "T3", br.r1 ? `${t("winnerOf")} ${t("round1Label")} 4` : "T6")}
                ${matchRow(`${t("semifinalLabel")} 1`, br.sf1, `${t("winnerOf")} ${t("quarterfinalLabel")} 1`, `${t("winnerOf")} ${t("quarterfinalLabel")} 2`)}
                ${matchRow(`${t("semifinalLabel")} 2`, br.sf2, `${t("winnerOf")} ${t("quarterfinalLabel")} 3`, `${t("winnerOf")} ${t("quarterfinalLabel")} 4`)}
                ${matchRow(t("finalMatchLabel"), br.final, `${t("winnerOf")} ${t("semifinalLabel")} 1`, `${t("winnerOf")} ${t("semifinalLabel")} 2`)}
                ${matchRow(t("thirdPlaceLabel"), br.third, `${t("loserOf")} ${t("semifinalLabel")} 1`, `${t("loserOf")} ${t("semifinalLabel")} 2`)}
              </tbody>
            </table>
          </div>`;
      };

      pages.push(`
        <section class="rp-page">
          ${sheetHeader(t("tabFinals"), `${t("prGeneratedAt")}: ${timestamp}`)}
          <div class="rp-stack">
            ${renderDivBlock(divs.gold, "#9A6700")}
            ${renderDivBlock(divs.silver, "#4D6278")}
          </div>
        </section>
      `);
    }

    const isPortrait = opts.orientation === "portrait";
    return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(state.meta.title)} — ${escapeHtml(t("printStudioTitle"))}</title>
  <style>
    @page { size: A4 ${opts.orientation}; margin: 9mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", Arial, sans-serif;
      color: #0F1D2E;
      background: #E5ECF5;
      font-size: ${isPortrait ? "10px" : "10.5px"};
      line-height: 1.3;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .preview-bar {
      position: sticky; top: 0; z-index: 10;
      background: #044E8D; color: #FFFFFF;
      padding: 10px 20px;
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.16);
    }
    .preview-bar button {
      border: 0; border-radius: 6px; padding: 7px 14px;
      font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .pb-print { background: #FFFFFF; color: #044E8D; }
    .pb-close { background: rgba(255,255,255,0.18); color: #FFFFFF; }
    .rp-page {
      background: #FFFFFF;
      width: ${isPortrait ? "192mm" : "279mm"};
      margin: 14px auto;
      padding: 8mm;
      border-radius: 4px;
      box-shadow: 0 2px 12px rgba(8,30,56,0.12);
      page-break-after: always;
      break-after: page;
    }
    .rp-page:last-child { page-break-after: auto; break-after: auto; }
    .rp-header {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      padding-bottom: 8px; margin-bottom: 10px;
      border-bottom: 2px solid #044E8D;
    }
    .rp-brand { display: flex; align-items: center; gap: 10px; }
    .rp-brand img { width: 38px; height: 38px; object-fit: contain; }
    .rp-title { font-size: 15px; font-weight: 700; color: #044E8D; }
    .rp-sub { font-size: 10px; color: #4A5E73; }
    .rp-section-meta { text-align: right; }
    .rp-sec-title { font-size: 13px; font-weight: 700; color: #0F1D2E; }
    .rp-sec-sub { font-size: 9.5px; color: #5A6D82; }
    .rp-table { width: 100%; border-collapse: collapse; font-variant-numeric: tabular-nums; }
    .rp-table th {
      color: #FFFFFF; background: #044E8D;
      font-size: 9.5px; font-weight: 600;
      padding: 6px 5px; border: 1px solid #CBD5E1; text-align: center;
    }
    .rp-table td { padding: 5px; border: 1px solid #CBD5E1; vertical-align: middle; }
    .rp-table tbody tr:nth-child(even) td { background: #F8FAFC; }
    .court-table td { padding: 6.5px 6px; font-size: ${isPortrait ? "9.5px" : "10.5px"}; }
    .b-id { font-weight: 700; color: #044E8D; }
    .c-center { text-align: center; }
    .c-right { text-align: right; }
    .colon { padding: 0 2px !important; border-left: 0 !important; border-right: 0 !important; color: #64748B; }
    .score-col { padding: 2px 4px !important; }
    .write-box {
      display: inline-flex; align-items: center; justify-content: center;
      width: 34px; height: 20px;
      border: 1px solid #94A3B8; background: #FFFFFF; border-radius: 3px;
      font-weight: 700; font-size: 10px; color: #0F1D2E;
      vertical-align: middle; font-variant-numeric: tabular-nums;
    }
    .write-box.filled { border-color: #64748B; background: #FFFFFF; color: #0F1D2E; }
    .write-box.win { border-color: #157347; background: #E7F5EE; color: #157347; }
    .fx-colon { display: inline-block; margin: 0 4px; color: #64748B; font-weight: 600; vertical-align: middle; }
    .note-col { font-size: 9px; color: #475569; }
    .mx-table { table-layout: fixed; font-size: ${isPortrait ? "6.7px" : "7.6px"}; }
    .mx-table th { padding: 4px 3px; font-size: 8.5px; }
    .mx-slot { text-align: center; background: #F1F5FA !important; font-size: 7.4px; white-space: nowrap; padding: 3px 2px !important; }
    .mx-cell { padding: 3px 4px !important; vertical-align: top !important; }
    .mx-top { display: flex; justify-content: space-between; font-size: 7px; color: #044E8D; margin-bottom: 1px; border-bottom: 1px solid #E2E8F0; padding-bottom: 1px; }
    .mx-teams { display: grid; grid-template-columns: 1fr auto 1fr; gap: 3px; align-items: center; line-height: 1.2; word-break: break-word; }
    .mx-vs { font-size: 6.5px; color: #64748B; }
    .mx-right { text-align: right; }
    .mx-empty { text-align: center; color: #CBD5E1; }
    .rp-stack { display: flex; flex-direction: column; gap: 14px; }
    .rp-group-bar {
      display: flex; justify-content: space-between; align-items: center;
      color: #FFFFFF; font-weight: 700; font-size: 11px;
      padding: 6px 10px;
    }
    .st-table th { background: #F1F5FA; color: #0F1D2E; }
    .st-table td { padding: 5.5px 6px; font-size: 10px; }
    .ov-table td { padding: 3.6px 5px; font-size: 9px; }
    .name-full { font-weight: 500; white-space: normal; }
    .row-qual td { background: #F3F8FD !important; }
    .row-cutoff td { border-bottom: 2px dashed #044E8D !important; }
    .rp-teams-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; padding: 8px; border: 1px solid #CBD5E1; border-top: 0; background: #F8FAFC; }
    .rp-team-box { font-size: 9.5px; line-height: 1.35; }
    .rp-team-lbl { font-weight: 700; margin-bottom: 2px; font-size: 9px; }
    @media print {
      body { background: #FFFFFF; }
      .preview-bar { display: none !important; }
      .rp-page { width: auto; margin: 0; padding: 0; box-shadow: none; border-radius: 0; }
    }
  </style>
</head>
<body>
  <div class="preview-bar">
    <span>${escapeHtml(state.meta.title)} · ${escapeHtml(t("printStudioTitle"))} (${pages.length})</span>
    <div style="display:flex;gap:8px;">
      <button class="pb-print" onclick="window.print()">${escapeHtml(t("print"))}</button>
      <button class="pb-close" onclick="window.close()">${escapeHtml(t("prClose"))}</button>
    </div>
  </div>
  ${pages.join("\n")}
</body>
</html>`;
  }

  function validateAndGetPrintHtml(forDownload = false) {
    const opts = getPrintOptions();
    const err = document.getElementById("printError");
    if (!opts.courtSheets && !opts.matrix && !opts.standings && !opts.overall && !opts.finals) {
      err.textContent = t("prSelectOne");
      return null;
    }
    err.textContent = "";
    return buildPrintReportHtml(opts, forDownload);
  }

  function triggerIframePrint(html) {
    let frame = document.getElementById("printReportFrame");
    if (frame) frame.remove();
    frame = document.createElement("iframe");
    frame.id = "printReportFrame";
    frame.style.position = "fixed";
    frame.style.right = "0";
    frame.style.bottom = "0";
    frame.style.width = "0";
    frame.style.height = "0";
    frame.style.border = "0";
    document.body.appendChild(frame);
    const doc = frame.contentDocument || frame.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();
    setTimeout(() => {
      try {
        frame.contentWindow.focus();
        frame.contentWindow.print();
      } catch (e) {
        console.error("Print failed:", e);
        window.print();
      }
    }, 250);
  }

  function openPrintModal() {
    document.getElementById("printError").textContent = "";
    openModal("printModal");
  }

  // ============================================
  // NAVIGATION & RENDER
  // ============================================
  function switchTab(tab) {
    if (tab === "admin" && !isUnlocked) return;
    if (tab === "finals" && state.config.hideFinalsTab) return;
    activeTab = tab;
    document.querySelectorAll(".tab-panel").forEach((p) => {
      p.classList.toggle("active", p.id === `panel-${tab}`);
    });
    renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderPrivacyModalContent() {
    const body = document.getElementById("privacyModalBody");
    if (!body) return;
    if (lang === "de") {
      body.innerHTML = `
        <div>
          <h4>1. Keine externen Fonts, kein Tracking</h4>
          <p>Diese Anwendung lädt die Schriftart <strong>Inter</strong> vollständig lokal vom eigenen Server (Self-Hosting). Es werden keine Verbindungen zu Google Fonts, externen CDNs, Analyse- oder Werbediensten aufgebaut.</p>
        </div>
        <div>
          <h4>2. Technisch notwendige Speicherung</h4>
          <ul>
            <li><strong>Lokaler Speicher (localStorage):</strong> Der Turnierstand wird zur schnellen Anzeige und Offline-Nutzung lokal im Browser gespeichert (Schlüssel <code>pb_turnier_2026_state_v1</code>). Es werden keine Passwörter oder Passwort-Hashes lokal gespeichert.</li>
            <li><strong>Admin-Sitzungscookie:</strong> Nur nach Anmeldung im Admin-Bereich wird ein technisch notwendiges, signiertes Session-Cookie (<code>pb_session</code>, <code>HttpOnly</code>, <code>SameSite=Strict</code>, max. 8 Stunden) gesetzt.</li>
          </ul>
        </div>
        <div>
          <h4>3. Turnierdaten &amp; Hosting</h4>
          <p>Turnierdaten (Teilnehmernamen, Gruppen, Spielpläne, Ergebnisse sowie Admin-Protokolleinträge) werden über Serverfunktionen (<code>/api/state</code>, <code>/api/auth</code>) bei <strong>Vercel</strong> (private Vercel-Blob-Speicherung) verarbeitet und abgerufen. Beim Aufruf können vom Hosting-Anbieter technisch bedingt Server-Zugriffsdaten (z. B. IP-Adresse, Zeitstempel, User-Agent) in Protokollen verarbeitet werden.</p>
        </div>
        <div>
          <h4>4. Betroffenenrechte (Art. 15–21 DSGVO)</h4>
          <p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung sowie Widerspruch bezüglich Ihrer personenbezogenen Daten.</p>
        </div>
        <div class="privacy-note">
          <strong>Hinweis für den Betreiber:</strong> Bitte ergänzen Sie vor dem produktiven Einsatz die Kontaktdaten der verantwortlichen Stelle für Datenschutzanfragen (Name, Anschrift, E-Mail).
        </div>
        <div class="modal-footer-inline">
          <button type="button" class="btn btn-secondary" data-close-modal="privacyModal">${escapeHtml(t("close"))}</button>
        </div>
      `;
    } else {
      body.innerHTML = `
        <div>
          <h4>1. Không tải font ngoài, không theo dõi</h4>
          <p>Ứng dụng tự lưu trữ (self-host) font <strong>Inter</strong> trực tiếp trên máy chủ của ứng dụng. Không kết nối tới Google Fonts, CDN bên thứ ba hay dịch vụ phân tích/quảng cáo.</p>
        </div>
        <div>
          <h4>2. Dữ liệu lưu trữ kỹ thuật cần thiết</h4>
          <ul>
            <li><strong>Bộ nhớ cục bộ (localStorage):</strong> Trạng thái giải đấu được lưu tạm trên trình duyệt (khóa <code>pb_turnier_2026_state_v1</code>) để tải nhanh và xem offline. Không lưu mật khẩu hay mã băm mật khẩu phía trình duyệt.</li>
            <li><strong>Cookie phiên Admin:</strong> Chỉ khi đăng nhập Admin, máy chủ mới đặt một cookie phiên kỹ thuật bắt buộc (<code>pb_session</code>, <code>HttpOnly</code>, <code>SameSite=Strict</code>, tối đa 8 giờ).</li>
          </ul>
        </div>
        <div>
          <h4>3. Dữ liệu giải đấu &amp; Hosting</h4>
          <p>Dữ liệu giải đấu (tên vận động viên, bảng đấu, lịch thi đấu, tỷ số và nhật ký thao tác Admin) được xử lý qua API (<code>/api/state</code>, <code>/api/auth</code>) và lưu riêng tư trên <strong>Vercel Blob</strong>. Khi truy cập, nhà cung cấp hosting có thể ghi nhận nhật ký kỹ thuật (địa chỉ IP, thời điểm, trình duyệt).</p>
        </div>
        <div>
          <h4>4. Quyền của người có dữ liệu (Art. 15–21 DSGVO)</h4>
          <p>Bạn có quyền yêu cầu truy cập, chỉnh sửa, xóa, hạn chế xử lý hoặc phản đối việc xử lý dữ liệu cá nhân của mình.</p>
        </div>
        <div class="privacy-note">
          <strong>Lưu ý cho ban tổ chức:</strong> Vui lòng bổ sung thông tin liên hệ của đơn vị chịu trách nhiệm xử lý dữ liệu (tên, địa chỉ, email) trước khi vận hành chính thức.
        </div>
        <div class="modal-footer-inline">
          <button type="button" class="btn btn-secondary" data-close-modal="privacyModal">${escapeHtml(t("close"))}</button>
        </div>
      `;
    }
    body.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });
  }

  function openPrivacyModal() {
    renderPrivacyModalContent();
    openModal("privacyModal");
  }

  function renderAll() {
    updateHeaderUI();
    if (activeTab === "overview") renderOverview();
    else if (activeTab === "schedule") renderSchedule();
    else if (activeTab === "standings") renderStandings();
    else if (activeTab === "finals") renderFinals();
    else if (activeTab === "players") renderPlayers();
    else if (activeTab === "admin") renderAdmin();
    const pm = document.getElementById("privacyModal");
    if (pm && pm.classList.contains("open")) renderPrivacyModalContent();
  }

  // ============================================
  // EVENTS
  // ============================================
  function initEvents() {
    // Live mobile/desktop detection on viewport resize & orientation change
    const handleViewportChange = () => {
      const next = detectMobile();
      if (next !== isMobile) {
        isMobile = next;
        document.body.classList.toggle("is-mobile", isMobile);
        if (isMobile && scheduleFilter.viewMode === "matrix") {
          scheduleFilter.viewMode = "timeline";
        }
        renderAll();
      }
    };
    if (mobileMQ && mobileMQ.addEventListener) mobileMQ.addEventListener("change", handleViewportChange);
    else window.addEventListener("resize", handleViewportChange);

    document.getElementById("brandBtn").addEventListener("click", () => switchTab("overview"));

    document.querySelectorAll("#mainNav .nav-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        lang = btn.dataset.lang;
        state.lang = lang;
        saveState();
        renderAll();
      });
    });

    document.getElementById("printQuickBtn").addEventListener("click", openPrintModal);
    document.getElementById("privacyLinkBtn")?.addEventListener("click", openPrivacyModal);

    document.getElementById("executePrintBtn").addEventListener("click", () => {
      const html = validateAndGetPrintHtml(false);
      if (!html) return;
      closeModal("printModal");
      triggerIframePrint(html);
    });

    document.getElementById("openPrintPreviewBtn").addEventListener("click", () => {
      const html = validateAndGetPrintHtml(false);
      if (!html) return;
      const win = window.open("", "_blank");
      if (!win) {
        triggerIframePrint(html);
        return;
      }
      win.document.open();
      win.document.write(html);
      win.document.close();
    });

    document.getElementById("downloadPrintHtmlBtn").addEventListener("click", () => {
      const html = validateAndGetPrintHtml(true);
      if (!html) return;
      const dateSlug = state.meta.dateLabel.replace(/[^0-9a-zA-Z_-]/g, "_");
      downloadFile(`pickleball_print_${dateSlug}.html`, html, "text/html;charset=utf-8");
    });

    document.getElementById("authToggleBtn").addEventListener("click", () => {
      if (isUnlocked) lockAdmin();
      else requireAdmin(() => {});
    });

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });
    document.getElementById("finalArrangeSaveBtn").addEventListener("click", saveFinalArrange);
    document.getElementById("finalArrangeAutoBtn").addEventListener("click", autoFinalArrangeSlot);
    document.querySelectorAll(".modal-backdrop").forEach((bg) => {
      bg.addEventListener("click", (e) => {
        if (e.target === bg) closeModal(bg.id);
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modalStack.length > 0) {
        closeModal(modalStack[modalStack.length - 1]);
      }
    });

    // Browser/gesture back closes the player page (history entry pushed on open)
    window.addEventListener("popstate", (e) => {
      const pm = document.getElementById("playerModal");
      if (pm && pm.classList.contains("open") && !(e.state && e.state.pbPlayerModal)) {
        closeModal("playerModal", { fromHistory: true });
      }
    });

    // Mobile: swipe down on the player page header to dismiss (like a page back)
    const playerPageEl = document.getElementById("playerModal");
    if (playerPageEl) {
      let touchStart = null;
      const headerEl = playerPageEl.querySelector(".modal-header");
      const cardEl = playerPageEl.querySelector(".modal");
      if (headerEl && cardEl) {
        headerEl.addEventListener("touchstart", (e) => {
          if (!isMobile || e.touches.length !== 1) return;
          touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
        }, { passive: true });
        headerEl.addEventListener("touchmove", (e) => {
          if (!touchStart || e.touches.length !== 1) return;
          const dy = e.touches[0].clientY - touchStart.y;
          const dx = Math.abs(e.touches[0].clientX - touchStart.x);
          if (dy > 0 && dy > dx) cardEl.style.transform = `translateY(${Math.min(dy, 160)}px)`;
        }, { passive: true });
        headerEl.addEventListener("touchend", (e) => {
          if (!touchStart) return;
          const p = e.changedTouches[0];
          const dy = p.clientY - touchStart.y;
          const dx = Math.abs(p.clientX - touchStart.x);
          const dt = Date.now() - touchStart.t;
          touchStart = null;
          cardEl.style.transform = "";
          if (dy > 80 && dx < 60 && dt < 900) closeModal("playerModal");
        });
        headerEl.addEventListener("touchcancel", () => {
          touchStart = null;
          cardEl.style.transform = "";
        });
      }
    }

    // Global delegated clicks
    document.body.addEventListener("click", (e) => {
      const addSlotBtn = e.target.closest("[data-add-match-slot]");
      if (addSlotBtn) {
        e.stopPropagation();
        openMatchFormModal(null, {
          start: addSlotBtn.dataset.slotStart,
          end: addSlotBtn.dataset.slotEnd,
          court: Number(addSlotBtn.dataset.slotCourt)
        });
        return;
      }
      const editMetaBtn = e.target.closest("[data-edit-match-meta]");
      if (editMetaBtn) {
        e.stopPropagation();
        openMatchFormModal(editMetaBtn.dataset.editMatchMeta);
        return;
      }
      const editFinalBtn = e.target.closest("[data-edit-final]");
      if (editFinalBtn) {
        e.stopPropagation();
        const [divKey, slotKey] = editFinalBtn.dataset.editFinal.split(":");
        openFinalScoreModal(divKey, slotKey);
        return;
      }
      const arrangeFinalBtn = e.target.closest("[data-arrange-final]");
      if (arrangeFinalBtn) {
        e.stopPropagation();
        const [divKey, slotKey] = arrangeFinalBtn.dataset.arrangeFinal.split(":");
        openFinalArrangeModal(divKey, slotKey);
        return;
      }
      const editBtn = e.target.closest("[data-edit-match]");
      if (editBtn) {
        e.stopPropagation();
        openScoreModal(editBtn.dataset.editMatch);
        return;
      }
      const editPlayerBtn = e.target.closest("[data-edit-player]");
      if (editPlayerBtn) {
        e.stopPropagation();
        openPlayerFormModal(editPlayerBtn.dataset.editPlayer, editPlayerBtn.dataset.playerGroup);
        return;
      }
      const delPlayerBtn = e.target.closest("[data-del-player]");
      if (delPlayerBtn) {
        e.stopPropagation();
        confirmDeletePlayer(delPlayerBtn.dataset.delPlayer, delPlayerBtn.dataset.playerGroup);
        return;
      }
      const playerEl = e.target.closest("[data-open-player]");
      if (playerEl) {
        e.stopPropagation();
        openPlayerModal(playerEl.dataset.openPlayer);
        return;
      }
      const gotoTab = e.target.closest("[data-goto-tab]");
      if (gotoTab) {
        switchTab(gotoTab.dataset.gotoTab);
        return;
      }
      const gotoCourt = e.target.closest("[data-goto-court]");
      if (gotoCourt) {
        const g = state.groups.find((x) => String(x.court) === gotoCourt.dataset.gotoCourt);
        scheduleFilter.group = g ? g.id : "ALL";
        scheduleFilter.court = gotoCourt.dataset.gotoCourt;
        scheduleFilter.viewMode = "court";
        switchTab("schedule");
        return;
      }
      const gotoGrpSched = e.target.closest("[data-goto-group-sched]");
      if (gotoGrpSched) {
        scheduleFilter.group = gotoGrpSched.dataset.gotoGroupSched;
        scheduleFilter.court = "ALL";
        switchTab("schedule");
      }
    });

    // Password eye toggle
    document.getElementById("pwEyeBtn").addEventListener("click", () => {
      const inp = document.getElementById("pwInput");
      inp.type = inp.type === "password" ? "text" : "password";
    });

    // Password login (verified strictly server-side via /api/auth HttpOnly session cookie)
    document.getElementById("passwordForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const entered = document.getElementById("pwInput").value;
      const err = document.getElementById("pwError");
      const submitBtn = e.currentTarget.querySelector('button[type="submit"]');
      err.textContent = "";

      if (!remoteAvailable()) {
        err.textContent = t("authRequiresServer");
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      try {
        const res = await fetch(REMOTE_AUTH_URL, {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password: entered }),
          cache: "no-store"
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && (data.role === "admin" || data.role === "super")) {
          authRole = data.role;
          isUnlocked = true;
          if (data.envManaged && typeof data.envManaged === "object") {
            envManaged = {
              admin: Boolean(data.envManaged.admin),
              super: Boolean(data.envManaged.super)
            };
          }
          const cb = pendingUnlockAction;
          pendingUnlockAction = null;
          closeModal("passwordModal");
          updateHeaderUI();
          renderAll();
          showToast(t("unlockedToast"));
          syncPull();
          if (typeof cb === "function") cb();
          return;
        }
        if (res.status === 429) err.textContent = t("pwTooManyAttempts");
        else if (res.status === 503) err.textContent = t("pwNotConfigured");
        else if (res.status === 404 || res.status === 405) err.textContent = t("authRequiresServer");
        else err.textContent = t("pwWrong");
      } catch {
        err.textContent = t("authRequiresServer");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }

      const modal = document.querySelector("#passwordModal .modal");
      if (modal) {
        modal.classList.remove("shake");
        void modal.offsetWidth;
        modal.classList.add("shake");
      }
      document.getElementById("pwInput").select();
    });

    // Score modal controls
    document.querySelectorAll(".seg-btn").forEach((b) => {
      b.addEventListener("click", () => {
        modalStatus = b.dataset.status;
        document.getElementById("scoreError").textContent = "";
        updateScoreModalVisuals();
      });
    });

    document.querySelectorAll(".stepper-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const rule = getActiveScoreRule();
        const cap = rule.strictScoring ? rule.maxCap : 99;
        const input = document.getElementById(`scoreInput${b.dataset.team}`);
        const cur = parseInt(input.value, 10);
        const next = Math.max(0, Math.min(cap, (Number.isNaN(cur) ? 0 : cur) + parseInt(b.dataset.step, 10)));
        input.value = next;
        document.getElementById("scoreError").textContent = "";
        updateScoreModalVisuals();
      });
    });

    document.querySelectorAll(".quick-chip").forEach((b) => {
      b.addEventListener("click", () => {
        document.getElementById(`scoreInput${b.dataset.setTeam}`).value = b.dataset.val;
        updateScoreModalVisuals();
      });
    });

    document.getElementById("scoreInput1").addEventListener("input", () => {
      document.getElementById("scoreError").textContent = "";
      updateScoreModalVisuals();
    });
    document.getElementById("scoreInput2").addEventListener("input", () => {
      document.getElementById("scoreError").textContent = "";
      updateScoreModalVisuals();
    });

    document.getElementById("swapScoresBtn").addEventListener("click", () => {
      const i1 = document.getElementById("scoreInput1");
      const i2 = document.getElementById("scoreInput2");
      const tmp = i1.value;
      i1.value = i2.value;
      i2.value = tmp;
      updateScoreModalVisuals();
    });

    document.getElementById("editMatchFromScoreBtn").addEventListener("click", () => {
      const id = Number(document.getElementById("scoreMatchId").value);
      closeModal("scoreModal");
      openMatchFormModal(id);
    });

    document.getElementById("scoreForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const kind = document.getElementById("scoreMatchKind").value || "vorrunde";
      const isFinalStage = kind.startsWith("final:");
      const raw1 = document.getElementById("scoreInput1").value;
      const raw2 = document.getElementById("scoreInput2").value;
      const note = document.getElementById("scoreNoteInput").value.trim();
      const errEl = document.getElementById("scoreError");

      const rule = getActiveScoreRule();
      let s1 = null;
      let s2 = null;

      if (modalStatus === "final" || modalStatus === "live") {
        const check = validateScoreDetailed(raw1, raw2, {
          ...rule,
          isLive: modalStatus === "live"
        });
        if (!check.ok) {
          errEl.textContent = t(check.errorKey, check.vars || {});
          return;
        }
        s1 = check.s1;
        s2 = check.s2;
      } else {
        const p1 = parseStrictInt(raw1);
        const p2 = parseStrictInt(raw2);
        if (!p1.ok || !p2.ok) {
          errEl.textContent = t("scoreIntOnly");
          return;
        }
        s1 = p1.value;
        s2 = p2.value;
      }

      if (isFinalStage) {
        const [, divKey, slotKey] = kind.split(":");
        if (!state.finals) state.finals = createDefaultFinals();
        const prevSnapshot = state.finals[divKey][slotKey] ? clone(state.finals[divKey][slotKey]) : null;
        if (modalStatus === "scheduled" && s1 === null && s2 === null && !note) {
          state.finals[divKey][slotKey] = null;
        } else {
          state.finals[divKey][slotKey] = {
            status: modalStatus,
            s1: s1 !== null && !Number.isNaN(s1) && s1 >= 0 ? s1 : null,
            s2: s2 !== null && !Number.isNaN(s2) && s2 >= 0 ? s2 : null,
            note,
            updatedAt: new Date().toISOString()
          };
        }
        pushAudit(null, `${divKey.toUpperCase()} ${slotKey} · ${s1 ?? "–"}–${s2 ?? "–"}`);
        saveState();
        closeModal("scoreModal");
        renderAll();
        showToast(t("scoreSavedToast", { id: `${divKey}-${slotKey}`, s1: s1 ?? "–", s2: s2 ?? "–" }), {
          onUndo: () => {
            state.finals[divKey][slotKey] = prevSnapshot;
            saveState();
            renderAll();
            showToast(t("undoneToast"));
          }
        });
        return;
      }

      const matchId = Number(document.getElementById("scoreMatchId").value);
      const prevSnapshot = state.results[matchId] ? clone(state.results[matchId]) : null;
      if (modalStatus === "scheduled" && s1 === null && s2 === null && !note) {
        delete state.results[matchId];
      } else {
        state.results[matchId] = {
          status: modalStatus,
          s1: s1 !== null && !Number.isNaN(s1) && s1 >= 0 ? s1 : null,
          s2: s2 !== null && !Number.isNaN(s2) && s2 >= 0 ? s2 : null,
          note,
          updatedAt: new Date().toISOString()
        };
      }

      pushAudit(matchId, `#${matchId} · ${modalStatus} · ${s1 ?? "–"}–${s2 ?? "–"}`);
      saveState();
      closeModal("scoreModal");
      renderAll();

      const playerModal = document.getElementById("playerModal");
      if (playerModal.classList.contains("open") && playerModal.dataset.currentPlayer) {
        openPlayerModal(playerModal.dataset.currentPlayer);
      }

      showToast(t("scoreSavedToast", { id: matchId, s1: s1 ?? "–", s2: s2 ?? "–" }), {
        onUndo: () => {
          if (prevSnapshot) state.results[matchId] = prevSnapshot;
          else delete state.results[matchId];
          saveState();
          renderAll();
          showToast(t("undoneToast"));
        }
      });
    });

    document.getElementById("clearScoreBtn").addEventListener("click", () => {
      const kind = document.getElementById("scoreMatchKind").value || "vorrunde";
      if (kind.startsWith("final:")) {
        const [, divKey, slotKey] = kind.split(":");
        const prevSnapshot = state.finals?.[divKey]?.[slotKey] ? clone(state.finals[divKey][slotKey]) : null;
        if (state.finals?.[divKey]) state.finals[divKey][slotKey] = null;
        saveState();
        closeModal("scoreModal");
        renderAll();
        showToast(t("scoreClearedToast", { id: `${divKey}-${slotKey}` }), {
          onUndo: () => {
            state.finals[divKey][slotKey] = prevSnapshot;
            saveState();
            renderAll();
            showToast(t("undoneToast"));
          }
        });
        return;
      }

      const matchId = Number(document.getElementById("scoreMatchId").value);
      const prevSnapshot = state.results[matchId] ? clone(state.results[matchId]) : null;
      delete state.results[matchId];
      pushAudit(matchId, `#${matchId} cleared`);
      saveState();
      closeModal("scoreModal");
      renderAll();
      showToast(t("scoreClearedToast", { id: matchId }), {
        onUndo: () => {
          if (prevSnapshot) state.results[matchId] = prevSnapshot;
          saveState();
          renderAll();
          showToast(t("undoneToast"));
        }
      });
    });

    // Player modal Edit button
    document.getElementById("editPlayerFromModalBtn").addEventListener("click", (e) => {
      openPlayerFormModal(e.currentTarget.dataset.editName, e.currentTarget.dataset.editGroup);
    });

    // Player form submit (Add / Edit with cascading rename across matches)
    document.getElementById("playerForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const origName = document.getElementById("pfOrigName").value;
      const origGroup = document.getElementById("pfOrigGroup").value;
      const newName = document.getElementById("pfName").value.trim();
      const newGroup = document.getElementById("pfGroup").value;
      const newSeed = Math.max(1, parseInt(document.getElementById("pfSeed").value, 10) || 1);
      const err = document.getElementById("playerFormError");

      if (!newName) return;
      const dstG = getGroupObj(newGroup);
      if (!dstG) return;

      const isEdit = Boolean(origName);
      const dup = dstG.players.some(
        (p) => normalizeText(p.name) === normalizeText(newName) && !(isEdit && origGroup === newGroup && p.name === origName)
      );
      if (dup) {
        err.textContent = t("playerDupName");
        return;
      }

      if (isEdit) {
        const srcG = getGroupObj(origGroup);
        if (srcG) srcG.players = srcG.players.filter((p) => p.name !== origName);
        dstG.players.push({ seed: newSeed, name: newName });
        dstG.players.sort((a, b) => a.seed - b.seed);
        // Cascade rename/group change inside all matches
        for (const m of state.matches) {
          m.team1 = m.team1.map((n) => (n === origName ? newName : n));
          m.team2 = m.team2.map((n) => (n === origName ? newName : n));
        }
        pushAudit(null, `${origName} → ${newName} (${newGroup})`);
      } else {
        dstG.players.push({ seed: newSeed, name: newName });
        dstG.players.sort((a, b) => a.seed - b.seed);
        pushAudit(null, `+ ${newName} (${newGroup})`);
      }

      saveState();
      closeModal("playerFormModal");
      if (isEdit && document.getElementById("playerModal").classList.contains("open")) {
        openPlayerModal(newName);
      }
      renderAll();
      showToast(t("playerSaved"));
    });

    document.getElementById("deletePlayerBtn").addEventListener("click", () => {
      const origName = document.getElementById("pfOrigName").value;
      const origGroup = document.getElementById("pfOrigGroup").value;
      if (origName && origGroup) confirmDeletePlayer(origName, origGroup);
    });

    // Match form group switch reloads player selects
    document.getElementById("mfGroup").addEventListener("change", (e) => {
      const current = ["mfT1A", "mfT1B", "mfT2A", "mfT2B"].map((id) => document.getElementById(id).value);
      const isEdit = Boolean(document.getElementById("matchFormOrigId").value);
      populateMatchPlayerSelects(e.target.value, isEdit ? current : []);
    });

    // Match form submit (Add / Edit)
    document.getElementById("matchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const origIdRaw = document.getElementById("matchFormOrigId").value;
      const isEdit = origIdRaw !== "";
      const origId = isEdit ? Number(origIdRaw) : null;
      const newId = parseInt(document.getElementById("mfId").value, 10);
      const start = document.getElementById("mfStart").value.trim();
      const end = document.getElementById("mfEnd").value.trim();
      const group = document.getElementById("mfGroup").value;
      const court = Number(document.getElementById("mfCourt").value);
      const team1 = [document.getElementById("mfT1A").value, document.getElementById("mfT1B").value];
      const team2 = [document.getElementById("mfT2A").value, document.getElementById("mfT2B").value];
      const err = document.getElementById("matchFormError");

      if (state.matches.some((m) => m.id === newId && (!isEdit || m.id !== origId))) {
        err.textContent = t("matchDupId");
        return;
      }
      if (new Set([...team1, ...team2]).size !== 4) {
        err.textContent = t("matchNeedFour");
        return;
      }

      if (isEdit) {
        const m = state.matches.find((x) => x.id === origId);
        if (m) {
          m.id = newId;
          m.start = start;
          m.end = end;
          m.group = group;
          m.court = court;
          m.team1 = team1;
          m.team2 = team2;
          if (origId !== newId && state.results[origId]) {
            state.results[newId] = state.results[origId];
            delete state.results[origId];
          }
        }
        pushAudit(newId, `Edit #${newId}`);
      } else {
        state.matches.push({ id: newId, start, end, court, phase: "Vorrunde", group, team1, team2 });
        pushAudit(newId, `+ #${newId}`);
      }

      saveState();
      closeModal("matchFormModal");
      renderAll();
      showToast(t("matchSaved", { id: newId }));
    });

    document.getElementById("deleteMatchBtn").addEventListener("click", () => {
      const origId = Number(document.getElementById("matchFormOrigId").value);
      if (!origId) return;
      showConfirm(t("matchDeleteConfirm", { id: origId }), () => {
        state.matches = state.matches.filter((m) => m.id !== origId);
        delete state.results[origId];
        pushAudit(origId, `- #${origId}`);
        saveState();
        closeModal("matchFormModal");
        renderAll();
        showToast(t("matchDeleted", { id: origId }));
      });
    });

    // Change password (Super Admin only, executed strictly server-side via PUT /api/auth)
    document.getElementById("changePwForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!isSuperAdmin()) return;
      const target = document.getElementById("changePwTarget").value;
      const oldPw = document.getElementById("oldPwInput").value;
      const newPw = document.getElementById("newPwInput").value;
      const confirmPw = document.getElementById("confirmPwInput").value;
      const err = document.getElementById("changePwError");
      const submitBtn = e.currentTarget.querySelector('button[type="submit"]');
      err.textContent = "";

      if (newPw.length < 8) {
        err.textContent = t("pwTooShort");
        return;
      }
      if (newPw !== confirmPw) {
        err.textContent = t("pwMismatch");
        return;
      }
      if (envManaged[target]) {
        err.textContent = t("pwManagedByEnv");
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      try {
        const res = await fetch(REMOTE_AUTH_URL, {
          method: "PUT",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            target,
            currentPassword: oldPw,
            newPassword: newPw
          }),
          cache: "no-store"
        });
        if (res.ok) {
          pushAudit(
            null,
            target === "super"
              ? lang === "de"
                ? "Hauptadmin-Passwort geändert"
                : "Đổi mật khẩu Admin chính"
              : lang === "de"
                ? "Admin-Passwort geändert"
                : "Đổi mật khẩu Admin"
          );
          saveState();
          closeModal("changePwModal");
          renderAll();
          showToast(t("pwChangedToast"));
          return;
        }
        if (res.status === 409) err.textContent = t("pwManagedByEnv");
        else if (res.status === 401) err.textContent = t("pwWrong");
        else if (res.status === 403) err.textContent = t("syncAuthError");
        else if (res.status === 400) err.textContent = t("pwTooShort");
        else err.textContent = t("authRequiresServer");
      } catch {
        err.textContent = t("authRequiresServer");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });

    document.getElementById("confirmOkBtn").addEventListener("click", () => {
      const cb = confirmCallback;
      confirmCallback = null;
      closeModal("confirmModal");
      if (typeof cb === "function") cb();
    });
  }

  initEvents();
  renderAll();
  initRemoteSync();
})();
