import type { MenuAddon, MenuCategory, MenuItem, MilkOption } from '@/data/menu';
import { useLanguageStore, type Locale } from '@/store/language';

export const TRANSLATIONS = {
  vi: {
    header: {
      stripBrand: 'Ủ LAB REWARDS:',
      stripBeforePhone: 'Đọc Số Điện Thoại tại quầy thu ngân để tích hoàn điểm ',
      stripBoldRate: '3% – 10% theo hạng thẻ',
      stripAfterRate: ' & trừ tiền trực tiếp tại quầy (Tặng 10.000đ thành viên mới)',
      strip4Tiers: 'Cơ chế tích điểm 4 hạng',
      joinNow: 'Tham gia ngay',
      mainNavLabel: 'Điều hướng chính',
      mobileNavLabel: 'Điều hướng di động',
      menu: 'Menu',
      memberRewards: 'Ưu đãi Thành viên',
      posAdmin: 'Quản trị POS',
      fanpageLabel: 'Fanpage',
      fanpageAria: 'Facebook Fanpage Ủ LAB',
      igAria: 'Instagram Ủ LAB',
      ttAria: 'TikTok Ủ LAB',
      grabAria: 'Đặt Ủ LAB trên GrabFood',
      profileAria: 'Tài khoản & điểm thưởng',
      signIn: 'Đăng nhập',
      cartAria: (count: number) => `Giỏ hàng (${count} món)`,
      rewardsWallet: 'Ví điểm thưởng',
      get10k: 'Nhận 10.000đ',
      langToggleAria: 'Chuyển ngôn ngữ',
    },
    home: {
      mastheadEyebrow: 'Ủ LAB · HỒ CHÍ MINH · TAKE-AWAY ATELIER',
      mastheadTitle: 'Matcha thủ công & Cold Brew ủ lạnh 18 giờ.',
      rewardsNoteTag: 'Ủ LAB REWARDS',
      rewardsNoteLink: 'Xem 4 hạng thẻ →',
      rewardsNotePart1: 'Đọc ',
      rewardsNoteStrong1: 'Số Điện Thoại',
      rewardsNotePart2: ' tại quầy thu ngân để tích hoàn ',
      rewardsNoteStrong2: '3% – 10%',
      rewardsNotePart3:
        ' theo hạng thẻ và trừ tiền trực tiếp tại quầy (đơn có trừ tiền không tích điểm mới). Thành viên mới nhận ngay ',
      rewardsNoteStrong3: '10.000đ',
      rewardsNoteEnd: '.',
      menuEyebrow: '01 / THỰC ĐƠN',
      menuHeading: 'Chọn thức uống yêu thích của bạn',
      searchPlaceholder: 'Tìm Matcha, Cold Brew, Cam sả...',
      searchAria: 'Tìm kiếm thức uống',
      signatureFilter: 'Signature',
      emptyTitle: 'Không tìm thấy món phù hợp',
      emptyText: 'Thử tìm với từ khóa khác hoặc xem toàn bộ thực đơn Ủ LAB.',
      emptyBtn: 'Xem tất cả thực đơn',
      itemCount: (n: number) => `${n} món`,
      addonsTitle: 'Lựa chọn thêm',
      addonsSub: 'Đồng giá 5.000đ',
      addonCreamFoam: '+ Kem Béo',
      addonMatcha1g: '+ 1g Matcha Fuji (Dòng Matcha)',
      craftColdBrewTitle: 'Cold Brew 18h:',
      craftColdBrewDesc:
        'Chiết xuất lạnh chậm 18 giờ từ hạt Arabica Cầu Đất, giữ trọn hương vị tự nhiên và hậu vị ngọt dịu thanh sâu.',
      craftMatchaTitle: 'Matcha Fuji MK4:',
      craftMatchaDesc:
        'Bột trà xanh nguyên chất nhập khẩu, cho hương thơm béo ngậy, mịn màng đậm đà vị umami.',
      craftMilkTitle: 'Tùy chọn Sữa:',
      craftMilkDesc:
        'Miễn phí chuyển đổi giữa Sữa thanh trùng và Sữa yến mạch (Oat) cho các món Matcha chỉ định.',
      rewardsEyebrow: '02 / THÀNH VIÊN · Ủ LAB REWARDS®',
      rewardsHeadline: 'Đọc số điện thoại tại quầy, tích & trừ điểm tức thì',
      rewardsBodyPart1: 'Khi đến mua Matcha và Cold Brew tại Ủ LAB, bạn chỉ cần ',
      rewardsBodyStrong1: 'đọc Số Điện Thoại cho thu ngân tại quầy',
      rewardsBodyPart2:
        ' (hoặc nhập SĐT khi đặt hàng). Thu ngân/POS sẽ nhập SĐT để cộng điểm tự động từ ',
      rewardsBodyStrong2: '3% đến 10% theo hạng thẻ',
      rewardsBodyPart3: ' và hỗ trợ ',
      rewardsBodyStrong3: 'trừ tiền tích lũy trực tiếp tại quầy',
      rewardsBodyEnd: ' (Lưu ý: Đơn nào có trừ tiền thì đơn đó không tích điểm mới).',
      walletBtn: (balance: string) => `Ví của bạn: ${balance} · Xem chi tiết`,
      registerBtn: 'Đăng ký nhận ngay 10.000đ',
      loginBtn: 'Đăng nhập thành viên',
      tierLevelPrefix: 'HẠNG 0',
      yourTierPill: 'Hạng của bạn',
      cashbackWord: 'Hoàn',
      perOrder: ' / mỗi đơn',
      cumulativeSpending: 'Chi tiêu tích lũy:',
      fromAmount: (amt: string) => `Từ ${amt}`,
      freeSignUp: 'Đăng ký miễn phí',
      tierPerk: 'Đặc quyền:',
      step1Title: 'Chọn món & Cỡ ly',
      step1Desc:
        'Tùy chọn Size M, Size L hoặc Chai thủy tinh cùng ghi chú độ ngọt, lượng đá theo gu riêng.',
      step2Title: 'Gửi đơn tại quầy / COD',
      step2Desc:
        'Đặt nhận trực tiếp tại quầy hoặc giao tận nơi — đơn hàng chuyển thẳng vào hệ thống pha chế Ủ LAB.',
      step3Title: 'Đọc SĐT tích & trừ điểm tại quầy',
      step3Desc:
        'Đọc số điện thoại tại quầy thu ngân để cộng tự động 3%–10% theo hạng thẻ hoặc trừ tiền ví trực tiếp (Đơn trừ tiền không tích điểm mới).',
      locationBadge: '03 / ĐIỂM BÁN Ủ LAB',
      locationTitle: 'Ghé quầy Ủ LAB thưởng thức trực tiếp',
      locationDesc:
        'Mỗi phần Matcha Fuji MK4 đánh chasen thủ công và Cold Brew ủ lạnh 18 giờ luôn sẵn sàng phục vụ mang đi hoặc đặt trước lấy ngay tại quầy.',
      storeAddressLabel: 'Địa chỉ cửa hàng',
      directionsBtn: 'Chỉ đường Google Maps',
      largeMapBtn: 'Xem trên bản đồ lớn',
      grabBtn: 'Đặt trên GrabFood',
      mapIframeTitle: (addr: string) => `Bản đồ Ủ LAB - ${addr}`,
      footerSubtitle: 'Matcha & Cold Brew Thủ Công',
      footerDesc:
        'Phòng thí nghiệm hương vị chuyên biệt về Matcha Fuji MK4 đánh chasen thủ công và Cold Brew ủ lạnh 18 giờ. Đặt món nhanh, đọc số điện thoại tích & trừ điểm trực tiếp tại quầy.',
      footerAddressLabel: 'Địa chỉ:',
      footerNavHeading: 'Trải nghiệm Ủ LAB',
      footerNavMenu: 'Thực đơn Matcha & Cold Brew',
      footerNavRewards: 'Chương trình Ủ LAB Rewards',
      footerNavMap: (addr: string) => `Bản đồ: ${addr}`,
      footerNavRegister: 'Đăng ký nhận 10.000đ',
      footerNavLogin: 'Đăng nhập thành viên',
      footerConnectHeading: 'Kết nối & Đặt món trực tiếp',
      footerConnectText:
        'Đặt món giao nhanh hoặc nhắn tin trực tiếp với barista Ủ LAB qua Facebook Fanpage.',
      footerMessenger: 'Nhắn tin đặt hàng',
      footerGrab: 'Đặt GrabFood',
      footerCopy: '© 2026 Ủ LAB · Matcha & Cold Brew Thủ Công',
    },
    categoryTabs: {
      tablistAria: 'Danh mục thực đơn',
      allDrinks: 'Tất cả món',
    },
    menuCard: {
      pointsTitle: 'Hoàn điểm tích lũy thành viên',
      pointsText: (amt: string) => `+${amt} điểm`,
      chooseSizeAria: (name: string) => `Chọn kích cỡ cho ${name}`,
      milkChoiceLabel: 'Tùy chọn sữa (Miễn phí)',
      addonsLabel: 'Lựa chọn thêm (+5.000đ)',
      priceWithAddon: (amt: string) => `Giá (+${amt} thêm)`,
      unitPrice: 'Đơn giá',
      addAria: (name: string, sizeLabel: string) => `Thêm ${name} (${sizeLabel}) vào giỏ hàng`,
      added: 'Đã thêm',
      add: 'Thêm món',
    },
    floatingCart: {
      openCartAria: 'Mở giỏ hàng đặt món',
      cartTitle: 'Giỏ hàng Ủ LAB',
      viewCartAria: (count: number, total: string) =>
        `Xem giỏ hàng: ${count} món, tổng cộng ${total}`,
      viewOrder: 'Xem đơn đặt hàng',
      selectedCount: (count: number) => `${count} món đã chọn`,
    },
    cartDrawer: {
      dialogAria: 'Giỏ hàng đặt món Ủ LAB',
      title: 'Đơn hàng của bạn',
      subtitle: 'Ủ LAB · Matcha & Cold Brew',
      closeAria: 'Đóng giỏ hàng',
      successTitle: 'Đặt Đơn Thành Công!',
      orderCodeLabel: (code: string) => `Mã đơn hàng: #${code}`,
      successDesc: 'Hệ thống Ủ LAB đã tiếp nhận đơn của bạn và gửi ngay tới quầy pha chế.',
      deliveryNoticeTitle: 'Giao Tới Nhà (Thanh toán COD)',
      deliveryNoticeDescBefore: 'Quán đã nhận đơn hàng COD của bạn! Nhân viên sẽ liên hệ SĐT ',
      deliveryNoticeDescAfter:
        ' trong ít phút để xác nhận địa chỉ và báo phí ship trước khi giao hàng.',
      pickupNoticeTitle: 'Lấy Trực Tiếp Tại Quán',
      pickupNoticeDesc:
        'Đơn hàng đang được chuẩn bị tại quầy Ủ LAB (124/1 Xô Viết Nghệ Tĩnh, Thạnh Mỹ Tây). Bạn có thể ghé quán nhận và thanh toán tiền trực tiếp!',
      chatZalo: '💬 Chat Zalo Quán',
      hotline: '📞 Hotline: 0947.038.325',
      messenger: '💬 Nhắn tin Facebook Messenger',
      hideSummary: 'Ẩn tóm tắt đơn ▲',
      showSummary: 'Xem tóm tắt đơn đã đặt ▼',
      doneBtn: 'Hoàn tất & Tiếp tục xem thực đơn',
      emptyText: 'Chưa có món nào trong giỏ',
      emptySubtext:
        'Khám phá thực đơn Matcha Fuji MK4 và Cold Brew ủ lạnh 18 giờ để bắt đầu đặt món.',
      emptyBrowseBtn: 'Xem thực đơn ngay',
      removeAria: (name: string) => `Xoá ${name}`,
      sizeLabel: 'Size:',
      milkRowLabel: 'Sữa (0đ):',
      addonsRowLabel: 'Thêm (+5k):',
      decQtyAria: 'Giảm số lượng',
      incQtyAria: 'Tăng số lượng',
      step1Title: '1. HÌNH THỨC ĐẶT HÀNG *',
      fulfillmentGroupAria: 'Chọn hình thức đặt hàng',
      pickupOption: '🏪 Lấy tại quán',
      deliveryOption: '🛵 COD giao tới nhà',
      step2Title: '2. THÔNG TIN KHÁCH HÀNG *',
      namePlaceholder: 'Họ và tên *',
      nameAria: 'Tên khách hàng',
      phonePlaceholder: 'Số điện thoại *',
      phoneAria: 'Số điện thoại',
      addressDeliveryPlaceholder: 'Địa chỉ nhận hàng chi tiết (Số nhà, đường, phường/xã) *',
      addressPickupPlaceholder: 'Thời gian dự kiến ghé lấy (VD: 8h30 sáng nay, chiều nay...)',
      addressAria: 'Địa chỉ hoặc thời gian ghé lấy',
      notePlaceholder: 'Ghi chú khẩu vị: Ít ngọt, đá riêng, nhiều đá...',
      noteAria: 'Ghi chú đơn hàng',
      quickNotes: ['Ít ngọt', 'Đá riêng', 'Không đường', 'Nhiều đá'] as const,
      pointsHeader: (tierName: string, rate: number) =>
        `Tích & Trừ điểm SĐT Ủ LAB (${tierName} · ${rate}%)`,
      balanceLabel: 'Số dư:',
      pointsPlaceholderLoggedIn: 'Nhập số điểm muốn trừ...',
      pointsPlaceholderGuest: 'Đăng nhập hoặc đọc SĐT tại quầy để trừ điểm...',
      pointsInputAria: 'Số điểm thưởng muốn dùng',
      useAllBtn: 'Dùng tối đa',
      pointsWarningUsed: (amt: string) =>
        `⚠️ Lưu ý: Đơn hàng có áp dụng trừ điểm ví (-${amt}) sẽ không tích điểm mới.`,
      pointsHintEarn: (amt: string, rate: number, tierName: string) =>
        `✨ Đọc SĐT tại quầy hoặc xác nhận đơn để tích tự động +${amt} (${rate}% hạng ${tierName}).`,
      summaryFulfillment: 'Hình thức đặt hàng',
      summarySubtotal: (count: number) => `Tạm tính (${count} món)`,
      summaryDiscount: 'Ưu đãi trừ điểm ví',
      summaryTotal: 'Tổng thanh toán',
      shipNotice: '🛵 Lưu ý: giá chưa bao gồm tiền ship',
      confirmOrderBtn: 'Xác Nhận Đặt Đơn',
      clearCartBtn: 'Xóa toàn bộ giỏ hàng',
      errMissingName: 'Vui lòng nhập họ và tên người đặt hàng.',
      errInvalidPhone: 'Vui lòng nhập số điện thoại hợp lệ (9–11 số, bắt đầu bằng số 0).',
      errMissingAddress: 'Vui lòng nhập địa chỉ giao hàng chi tiết để quán giao tận nơi.',
    },
    profilePanel: {
      dialogAria: 'Tài khoản Ủ LAB Rewards',
      title: 'Ủ LAB Rewards®',
      subtitle: 'Thành viên & Tích điểm thưởng',
      closeAria: 'Đóng bảng tài khoản',
      pointsBalanceLabel: 'Số dư ví thưởng',
      cashbackPill: (rate: number) => `Hoàn ${rate}% / đơn`,
      counterHintTitle: 'Đọc Số Điện Thoại tích & trừ điểm tại quầy',
      counterHintDesc: (rate: number) =>
        `Thu ngân nhập SĐT tại quầy để cộng hoàn điểm ${rate}% theo hạng thẻ hoặc trừ tiền trực tiếp (Lưu ý: Đơn có trừ tiền không tích điểm mới)`,
      tierProgressPrefix: 'Tiến trình thăng hạng ',
      accumulatedLabel: (amt: string) => `Đã tích lũy: ${amt}`,
      remainingLabel: (amt: string) => `Còn thêm: ${amt}`,
      maxTierText: 'Bạn đang ở hạng cao nhất (Diamond · Hoàn 10%)',
      tabHistory: (count: number) => `Lịch sử điểm (${count})`,
      tabPolicy: 'Đặc quyền hạng',
      emptyHistoryLine1: 'Chưa có giao dịch tích điểm nào.',
      emptyHistoryLine2:
        'Hãy đọc số điện thoại tại quầy khi mua nước để nhận hoàn điểm 3%–10% theo hạng thẻ!',
      spendThreshold: (amt: string) => `Chi tiêu ≥ ${amt}`,
      defaultOnSignup: 'Mặc định khi đăng ký',
      cashbackText: (rate: number) => `Hoàn ${rate}%`,
      signOutBtn: (id: string) => `Đăng xuất (${id})`,
      guestEyebrow: 'Ủ LAB REWARDS®',
      guestTitle: 'Tham gia thành viên nhận ngay 10.000đ',
      guestDescPart1: 'Đọc số điện thoại tại quầy để tích điểm từ ',
      guestDescStrong: '3% đến 10% theo hạng thẻ',
      guestDescPart2:
        ' và trừ tiền trực tiếp tại quầy (Lưu ý: Đơn có trừ tiền không tích điểm mới).',
      registerBtn: 'Đăng ký nhận 10.000đ',
      loginBtn: 'Đăng nhập tài khoản',
      tierListTitle: '4 Hạng thành viên & Quyền lợi',
      starterTier: 'Khởi đầu',
    },
    login: {
      eyebrow: 'Ủ LAB REWARDS®',
      title: 'Đăng nhập thành viên',
      description: 'Đọc SĐT tại quầy để tích điểm 3%–10% theo hạng thẻ và trừ tiền trực tiếp',
      accountLabel: 'Số điện thoại hoặc Email',
      accountPlaceholder: 'VD: 0901234567 hoặc email...',
      passwordLabel: 'Mật khẩu',
      passwordPlaceholder: 'Nhập mật khẩu của bạn...',
      submitBtn: 'Đăng nhập',
      noAccount: 'Chưa có tài khoản thành viên?',
      registerNow: 'Đăng ký ngay (+10.000đ)',
      backBtn: '← Quay lại thực đơn Ủ LAB',
      loading: 'Đang tải...',
      errMissingAccount: 'Vui lòng nhập số điện thoại hoặc email',
      errMissingPassword: 'Vui lòng nhập mật khẩu',
      errInvalidCredentials: 'Số điện thoại hoặc mật khẩu không chính xác',
    },
    register: {
      eyebrow: 'Ủ LAB REWARDS® · WELCOME BONUS',
      title: 'Đăng ký thành viên Ủ LAB',
      descriptionBefore: 'Nhận ngay ',
      descriptionStrong: '10.000đ',
      descriptionAfter: ' vào ví thưởng & hoàn điểm tới 10% mỗi lần uống nước',
      successTitle: 'Đăng ký thành công!',
      successTextBefore: 'Chào mừng bạn đến với Ủ LAB! Bạn vừa nhận được ',
      successTextStrong: '+10.000đ',
      successTextAfter: ' vào ví thưởng thành viên.',
      redirecting: 'Đang chuyển vào hệ thống...',
      nameLabel: 'Họ và tên *',
      namePlaceholder: 'VD: Nguyễn Văn A',
      phoneLabel: 'Số điện thoại *',
      phonePlaceholder: '0901234567',
      emailLabel: 'Email (không bắt buộc)',
      emailPlaceholder: 'email@example.com',
      passwordLabel: 'Mật khẩu *',
      passwordPlaceholder: 'Tối thiểu 6 ký tự',
      confirmLabel: 'Nhập lại *',
      confirmPlaceholder: 'Xác nhận mật khẩu',
      creatingBtn: 'Đang tạo tài khoản...',
      submitBtn: 'Đăng ký nhận ngay 10.000đ',
      benefitsTitle: 'ĐẶC QUYỀN THÀNH VIÊN Ủ LAB',
      benefit1: '+10.000đ chào mừng',
      benefit2: 'Hoàn 3% – 10% mỗi đơn',
      benefit3: 'Thưởng thăng hạng',
      hasAccount: 'Đã có tài khoản?',
      loginNow: 'Đăng nhập ngay',
      backBtn: '← Quay lại thực đơn Ủ LAB',
      loading: 'Đang tải...',
      errMissingName: 'Vui lòng nhập họ và tên',
      errInvalidPhone: 'Số điện thoại không hợp lệ (tối thiểu 9 số)',
      errShortPassword: 'Mật khẩu phải có ít nhất 6 ký tự',
      errMismatchPassword: 'Xác nhận mật khẩu không khớp',
      errFallback: 'Đăng ký thất bại, vui lòng thử lại',
    },
    scan: {
      bannerEyebrow: 'Ủ LAB REWARDS® · TÍCH ĐIỂM TỪ TEM LY',
      bannerTitle: 'Nhận Hoàn Điểm Thành Viên',
      bannerSubtitleBefore: 'Hoàn điểm từ ',
      bannerSubtitleStrong: '3% – 10%',
      bannerSubtitleAfter: ' giá trị mỗi ly nước vào ví thưởng',
      memberFallback: 'Thành viên',
      cashbackRate: (rate: number) => `Hoàn ${rate}%`,
      qrValidBadge: 'Đã nhận diện mã tem hợp lệ',
      drinkValueLabel: 'Giá trị ly nước',
      cashbackPreviewLabel: 'Hoàn điểm tích lũy',
      phonePromptTitle: 'Nhập SĐT để nhận điểm',
      phonePromptSubtitle:
        'Nhập số điện thoại thành viên của bạn để cộng ngay điểm hoàn từ ly nước này vào ví.',
      phonePlaceholder: 'Nhập SĐT của bạn (VD: 0901234567)',
      claimBtn: 'Nhận hoàn điểm ngay',
      noAccount: 'Chưa có tài khoản thành viên?',
      registerAndClaim: 'Đăng ký nhận 10.000đ + cộng mã này',
      lookingUpTitle: 'Đang kiểm tra tài khoản thành viên...',
      processingTitle: 'Đang cộng điểm hoàn vào ví...',
      stickerCodeLabel: 'Mã tem:',
      successTitle: 'Tích điểm thành công!',
      creditedTo: 'Đã cộng hoàn điểm vào ví của ',
      youLabel: 'bạn',
      rowCode: 'Mã tem trên ly',
      rowDrinkVal: 'Giá trị ly nước',
      rowCashback: (rate: number) => `Hoàn điểm theo hạng (${rate}%)`,
      tierUpMsg: (tierName: string) => `Chúc mừng thăng hạng ${tierName}!`,
      tierUpBonus: (amt: string) => `+${amt} thưởng lên hạng`,
      rowNewBalance: 'Số dư ví thưởng mới',
      backHomeUsePoints: 'Về thực đơn & Dùng điểm đặt món',
      noCodeTitle: 'Quét bằng Camera điện thoại',
      noCodeSubtitleBefore: 'Mở ứng dụng ',
      noCodeSubtitleStrong: 'Camera',
      noCodeSubtitleAfter:
        ' trên điện thoại và hướng vào tem QR dán trên ly nước Ủ LAB. Điện thoại sẽ tự động mở đường dẫn nhận hoàn điểm.',
      guideStep1: 'Mở ứng dụng Camera mặc định trên iPhone hoặc Android',
      guideStep2: 'Hướng vào tem QR dán trên ly Matcha / Cold Brew',
      guideStep3: 'Chạm vào thông báo đường link để tự động cộng điểm vào ví',
      manualPlaceholder: 'Hoặc nhập mã in dưới tem nếu tem bị mờ...',
      manualAria: 'Mã tem QR',
      manualSubmit: 'Xác nhận',
      backToMenuArrow: '← Quay về thực đơn đặt món',
      errorTitle: 'Không thể tích điểm',
      retryOtherCode: 'Nhập lại mã tem khác',
      backToMenuShort: '← Quay về thực đơn',
      loadingScan: 'Đang kiểm tra đường dẫn tích điểm...',
      errInvalidCodeLink: 'Đường dẫn không chứa mã tích điểm hợp lệ.',
      errInvalidPhone: 'Vui lòng nhập số điện thoại hợp lệ (ít nhất 9 chữ số)',
      demoMemberPrefix: 'Thành viên',
    },
  },
  en: {
    header: {
      stripBrand: 'Ủ LAB REWARDS:',
      stripBeforePhone: 'Share your phone number at checkout to earn ',
      stripBoldRate: '3% – 10% cashback by tier',
      stripAfterRate: ' & redeem directly at the counter (+10,000đ welcome bonus)',
      strip4Tiers: '4-Tier Rewards Guide',
      joinNow: 'Join Now',
      mainNavLabel: 'Main navigation',
      mobileNavLabel: 'Mobile navigation',
      menu: 'Menu',
      memberRewards: 'Member Rewards',
      posAdmin: 'POS Admin',
      fanpageLabel: 'Fanpage',
      fanpageAria: 'Ủ LAB Facebook Fanpage',
      igAria: 'Ủ LAB Instagram',
      ttAria: 'Ủ LAB TikTok',
      grabAria: 'Order Ủ LAB on GrabFood',
      profileAria: 'Account & rewards points',
      signIn: 'Sign In',
      cartAria: (count: number) => `Cart (${count} ${count === 1 ? 'item' : 'items'})`,
      rewardsWallet: 'Rewards Wallet',
      get10k: 'Get 10,000đ',
      langToggleAria: 'Switch language',
    },
    home: {
      mastheadEyebrow: 'Ủ LAB · HO CHI MINH CITY · TAKE-AWAY ATELIER',
      mastheadTitle: 'Hand-whisked Matcha & 18-Hour Cold Brew.',
      rewardsNoteTag: 'Ủ LAB REWARDS',
      rewardsNoteLink: 'View 4 tiers →',
      rewardsNotePart1: 'Share your ',
      rewardsNoteStrong1: 'Phone Number',
      rewardsNotePart2: ' at the cashier to earn ',
      rewardsNoteStrong2: '3% – 10%',
      rewardsNotePart3:
        ' cashback by tier and redeem directly in-store (orders using wallet points do not earn new points). New members get ',
      rewardsNoteStrong3: '10,000đ',
      rewardsNoteEnd: ' immediately.',
      menuEyebrow: '01 / MENU',
      menuHeading: 'Choose your favorite drink',
      searchPlaceholder: 'Search Matcha, Cold Brew, Lemongrass...',
      searchAria: 'Search drinks',
      signatureFilter: 'Signature',
      emptyTitle: 'No matching drinks found',
      emptyText: 'Try another keyword or browse the full Ủ LAB menu.',
      emptyBtn: 'View full menu',
      itemCount: (n: number) => `${n} ${n === 1 ? 'drink' : 'drinks'}`,
      addonsTitle: 'Add-ons',
      addonsSub: '5,000đ each',
      addonCreamFoam: '+ Cream Foam',
      addonMatcha1g: '+ 1g Fuji Matcha (Matcha line)',
      craftColdBrewTitle: '18h Cold Brew:',
      craftColdBrewDesc:
        'Slow-steeped for 18 hours from Cầu Đất Arabica beans for natural clarity and a smooth, lingering sweet finish.',
      craftMatchaTitle: 'Fuji MK4 Matcha:',
      craftMatchaDesc:
        'Imported ceremonial-grade green tea powder, delivering a creamy aroma and rich, velvety umami.',
      craftMilkTitle: 'Milk Options:',
      craftMilkDesc:
        'Complimentary switch between Fresh Milk and Oat Milk on designated Matcha drinks.',
      rewardsEyebrow: '02 / MEMBERSHIP · Ủ LAB REWARDS®',
      rewardsHeadline: 'Share your phone at the counter, earn & redeem instantly',
      rewardsBodyPart1: 'When ordering Matcha or Cold Brew at Ủ LAB, simply ',
      rewardsBodyStrong1: 'share your Phone Number with our cashier',
      rewardsBodyPart2:
        ' (or enter it when ordering online). Our POS automatically awards ',
      rewardsBodyStrong2: '3% to 10% cashback by tier',
      rewardsBodyPart3: ' and lets you ',
      rewardsBodyStrong3: 'redeem wallet credit directly at checkout',
      rewardsBodyEnd: ' (Note: Orders that redeem points do not earn new cashback points).',
      walletBtn: (balance: string) => `Your Wallet: ${balance} · View details`,
      registerBtn: 'Sign up & get 10,000đ',
      loginBtn: 'Member Sign In',
      tierLevelPrefix: 'TIER 0',
      yourTierPill: 'Your Tier',
      cashbackWord: 'Earn',
      perOrder: ' / order',
      cumulativeSpending: 'Cumulative spend:',
      fromAmount: (amt: string) => `From ${amt}`,
      freeSignUp: 'Free sign-up',
      tierPerk: 'Perk:',
      step1Title: 'Pick Your Drink & Size',
      step1Desc:
        'Choose Size M, Size L, or Glass Bottle with custom sweetness and ice notes to match your taste.',
      step2Title: 'Order Pickup / COD Delivery',
      step2Desc:
        'Order for counter pickup or doorstep delivery — sent directly to the Ủ LAB brew bar.',
      step3Title: 'Share Phone to Earn & Redeem',
      step3Desc:
        'Give your phone number at checkout to earn 3%–10% by tier or redeem wallet credit directly (point-redeemed orders do not earn new points).',
      locationBadge: '03 / Ủ LAB COUNTER',
      locationTitle: 'Visit Ủ LAB counter for fresh hand-crafted drinks',
      locationDesc:
        'Every hand-whisked Fuji MK4 Matcha and 18-hour Cold Brew is prepared fresh to order for grab-and-go or pre-order pickup at our counter.',
      storeAddressLabel: 'Store Address',
      directionsBtn: 'Google Maps Directions',
      largeMapBtn: 'Open larger map',
      grabBtn: 'Order on GrabFood',
      mapIframeTitle: (addr: string) => `Ủ LAB Map - ${addr}`,
      footerSubtitle: 'Hand-crafted Matcha & Cold Brew',
      footerDesc:
        'A flavor lab dedicated to hand-whisked Fuji MK4 Matcha and 18-hour slow-steeped Cold Brew. Order ahead and use your phone number to earn & redeem points at checkout.',
      footerAddressLabel: 'Address:',
      footerNavHeading: 'Explore Ủ LAB',
      footerNavMenu: 'Matcha & Cold Brew Menu',
      footerNavRewards: 'Ủ LAB Rewards Program',
      footerNavMap: (addr: string) => `Map: ${addr}`,
      footerNavRegister: 'Sign up for 10,000đ',
      footerNavLogin: 'Member Sign In',
      footerConnectHeading: 'Connect & Direct Order',
      footerConnectText:
        'Order fast delivery or chat directly with an Ủ LAB barista on our Facebook Fanpage.',
      footerMessenger: 'Message to Order',
      footerGrab: 'GrabFood',
      footerCopy: '© 2026 Ủ LAB · Hand-crafted Matcha & Cold Brew',
    },
    categoryTabs: {
      tablistAria: 'Menu categories',
      allDrinks: 'All Drinks',
    },
    menuCard: {
      pointsTitle: 'Member rewards cashback',
      pointsText: (amt: string) => `+${amt} pts`,
      chooseSizeAria: (name: string) => `Select size for ${name}`,
      milkChoiceLabel: 'Milk Choice (Free)',
      addonsLabel: 'Add-ons (+5,000đ)',
      priceWithAddon: (amt: string) => `Price (+${amt} add-on)`,
      unitPrice: 'Unit price',
      addAria: (name: string, sizeLabel: string) => `Add ${name} (${sizeLabel}) to cart`,
      added: 'Added',
      add: 'Add',
    },
    floatingCart: {
      openCartAria: 'Open order cart',
      cartTitle: 'Ủ LAB Cart',
      viewCartAria: (count: number, total: string) =>
        `View cart: ${count} ${count === 1 ? 'item' : 'items'}, total ${total}`,
      viewOrder: 'View Order',
      selectedCount: (count: number) => `${count} ${count === 1 ? 'item' : 'items'} selected`,
    },
    cartDrawer: {
      dialogAria: 'Ủ LAB Order Cart',
      title: 'Your Order',
      subtitle: 'Ủ LAB · Matcha & Cold Brew',
      closeAria: 'Close cart',
      successTitle: 'Order Placed!',
      orderCodeLabel: (code: string) => `Order Code: #${code}`,
      successDesc: 'Ủ LAB has received your order and sent it straight to the brew bar.',
      deliveryNoticeTitle: 'Home Delivery (Cash on Delivery)',
      deliveryNoticeDescBefore:
        'We have received your COD order! Our team will call ',
      deliveryNoticeDescAfter:
        ' shortly to confirm your address and delivery fee before dispatch.',
      pickupNoticeTitle: 'In-Store Counter Pickup',
      pickupNoticeDesc:
        'Your order is being prepared at Ủ LAB (124/1 Xô Viết Nghệ Tĩnh, Thạnh Mỹ Tây). Drop by to pick up and pay directly at the counter!',
      chatZalo: '💬 Chat on Zalo',
      hotline: '📞 Hotline: 0947.038.325',
      messenger: '💬 Message on Facebook',
      hideSummary: 'Hide order summary ▲',
      showSummary: 'View order summary ▼',
      doneBtn: 'Done & Back to Menu',
      emptyText: 'Your cart is empty',
      emptySubtext:
        'Explore our Fuji MK4 Matcha and 18-hour Cold Brew menu to start your order.',
      emptyBrowseBtn: 'Browse Menu',
      removeAria: (name: string) => `Remove ${name}`,
      sizeLabel: 'Size:',
      milkRowLabel: 'Milk (0đ):',
      addonsRowLabel: 'Add (+5k):',
      decQtyAria: 'Decrease quantity',
      incQtyAria: 'Increase quantity',
      step1Title: '1. ORDER FULFILLMENT *',
      fulfillmentGroupAria: 'Choose fulfillment option',
      pickupOption: '🏪 Counter Pickup',
      deliveryOption: '🛵 COD Delivery',
      step2Title: '2. CUSTOMER DETAILS *',
      namePlaceholder: 'Full name *',
      nameAria: 'Customer name',
      phonePlaceholder: 'Phone number *',
      phoneAria: 'Phone number',
      addressDeliveryPlaceholder: 'Full delivery address (Street, ward, district) *',
      addressPickupPlaceholder: 'Estimated pickup time (e.g., 8:30 AM today...)',
      addressAria: 'Delivery address or pickup time',
      notePlaceholder: 'Taste notes: Less sweet, ice on the side, extra ice...',
      noteAria: 'Order note',
      quickNotes: ['Less sweet', 'Ice on the side', 'No sugar', 'Extra ice'] as const,
      pointsHeader: (tierName: string, rate: number) =>
        `Ủ LAB Phone Rewards (${tierName} · ${rate}%)`,
      balanceLabel: 'Balance:',
      pointsPlaceholderLoggedIn: 'Enter points to redeem...',
      pointsPlaceholderGuest: 'Sign in or share phone at counter to redeem...',
      pointsInputAria: 'Reward points to redeem',
      useAllBtn: 'Use max',
      pointsWarningUsed: (amt: string) =>
        `⚠️ Note: Orders redeeming wallet points (-${amt}) will not earn new cashback points.`,
      pointsHintEarn: (amt: string, rate: number, tierName: string) =>
        `✨ Share your phone at the counter or place order to earn +${amt} (${rate}% ${tierName} tier).`,
      summaryFulfillment: 'Fulfillment',
      summarySubtotal: (count: number) =>
        `Subtotal (${count} ${count === 1 ? 'item' : 'items'})`,
      summaryDiscount: 'Wallet points redeemed',
      summaryTotal: 'Total due',
      shipNotice: '🛵 Note: price excludes delivery fee',
      confirmOrderBtn: 'Confirm Order',
      clearCartBtn: 'Clear cart',
      errMissingName: 'Please enter your full name.',
      errInvalidPhone: 'Please enter a valid phone number (9–11 digits starting with 0).',
      errMissingAddress: 'Please enter a detailed delivery address.',
    },
    profilePanel: {
      dialogAria: 'Ủ LAB Rewards Account',
      title: 'Ủ LAB Rewards®',
      subtitle: 'Membership & Cashback Wallet',
      closeAria: 'Close account panel',
      pointsBalanceLabel: 'Rewards Wallet Balance',
      cashbackPill: (rate: number) => `Earn ${rate}% / order`,
      counterHintTitle: 'Share your Phone Number at checkout to earn & redeem',
      counterHintDesc: (rate: number) =>
        `Our cashier enters your phone number to award ${rate}% tier cashback or redeem wallet balance directly (Note: Orders redeeming points do not earn new points)`,
      tierProgressPrefix: 'Progress to ',
      accumulatedLabel: (amt: string) => `Total spent: ${amt}`,
      remainingLabel: (amt: string) => `Remaining: ${amt}`,
      maxTierText: 'You have reached the highest tier (Diamond · 10% cashback)',
      tabHistory: (count: number) => `Points History (${count})`,
      tabPolicy: 'Tier Perks',
      emptyHistoryLine1: 'No point transactions yet.',
      emptyHistoryLine2:
        'Share your phone number at checkout to earn 3%–10% cashback based on your tier!',
      spendThreshold: (amt: string) => `Spend ≥ ${amt}`,
      defaultOnSignup: 'Default upon sign-up',
      cashbackText: (rate: number) => `Earn ${rate}%`,
      signOutBtn: (id: string) => `Sign out (${id})`,
      guestEyebrow: 'Ủ LAB REWARDS®',
      guestTitle: 'Join now & get 10,000đ welcome bonus',
      guestDescPart1: 'Share your phone number at the counter to earn ',
      guestDescStrong: '3% to 10% cashback by tier',
      guestDescPart2:
        ' and redeem credit directly (Note: Orders redeeming points do not earn new points).',
      registerBtn: 'Sign up & get 10,000đ',
      loginBtn: 'Member Sign In',
      tierListTitle: '4 Membership Tiers & Perks',
      starterTier: 'Starter',
    },
    login: {
      eyebrow: 'Ủ LAB REWARDS®',
      title: 'Member Sign In',
      description: 'Share your phone at checkout to earn 3%–10% cashback and redeem directly',
      accountLabel: 'Phone Number or Email',
      accountPlaceholder: 'e.g. 0901234567 or email...',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Enter your password...',
      submitBtn: 'Sign In',
      noAccount: 'Don’t have a member account?',
      registerNow: 'Sign up now (+10,000đ)',
      backBtn: '← Back to Ủ LAB Menu',
      loading: 'Loading...',
      errMissingAccount: 'Please enter your phone number or email',
      errMissingPassword: 'Please enter your password',
      errInvalidCredentials: 'Incorrect phone number or password',
    },
    register: {
      eyebrow: 'Ủ LAB REWARDS® · WELCOME BONUS',
      title: 'Join Ủ LAB Membership',
      descriptionBefore: 'Get ',
      descriptionStrong: '10,000đ',
      descriptionAfter: ' in your rewards wallet & earn up to 10% cashback on every drink',
      successTitle: 'Registration Successful!',
      successTextBefore: 'Welcome to Ủ LAB! You just received ',
      successTextStrong: '+10,000đ',
      successTextAfter: ' in your member rewards wallet.',
      redirecting: 'Redirecting...',
      nameLabel: 'Full Name *',
      namePlaceholder: 'e.g. Alex Nguyen',
      phoneLabel: 'Phone Number *',
      phonePlaceholder: '0901234567',
      emailLabel: 'Email (optional)',
      emailPlaceholder: 'email@example.com',
      passwordLabel: 'Password *',
      passwordPlaceholder: 'At least 6 characters',
      confirmLabel: 'Confirm Password *',
      confirmPlaceholder: 'Re-enter password',
      creatingBtn: 'Creating account...',
      submitBtn: 'Sign up & get 10,000đ',
      benefitsTitle: 'Ủ LAB MEMBER BENEFITS',
      benefit1: '+10,000đ welcome bonus',
      benefit2: '3% – 10% cashback per order',
      benefit3: 'Tier level-up rewards',
      hasAccount: 'Already have an account?',
      loginNow: 'Sign in now',
      backBtn: '← Back to Ủ LAB Menu',
      loading: 'Loading...',
      errMissingName: 'Please enter your full name',
      errInvalidPhone: 'Invalid phone number (minimum 9 digits)',
      errShortPassword: 'Password must be at least 6 characters',
      errMismatchPassword: 'Passwords do not match',
      errFallback: 'Registration failed, please try again',
    },
    scan: {
      bannerEyebrow: 'Ủ LAB REWARDS® · CUP STICKER REWARDS',
      bannerTitle: 'Claim Member Cashback',
      bannerSubtitleBefore: 'Earn ',
      bannerSubtitleStrong: '3% – 10%',
      bannerSubtitleAfter: ' of every drink value into your rewards wallet',
      memberFallback: 'Member',
      cashbackRate: (rate: number) => `Earn ${rate}%`,
      qrValidBadge: 'Valid sticker code detected',
      drinkValueLabel: 'Drink Value',
      cashbackPreviewLabel: 'Cashback Earned',
      phonePromptTitle: 'Enter Phone to Claim Points',
      phonePromptSubtitle:
        'Enter your member phone number to credit cashback from this drink directly to your wallet.',
      phonePlaceholder: 'Your phone number (e.g. 0901234567)',
      claimBtn: 'Claim Cashback Now',
      noAccount: 'Don’t have a member account?',
      registerAndClaim: 'Sign up for 10,000đ + claim this code',
      lookingUpTitle: 'Checking member account...',
      processingTitle: 'Crediting cashback to your wallet...',
      stickerCodeLabel: 'Sticker code:',
      successTitle: 'Points Credited!',
      creditedTo: 'Cashback credited to ',
      youLabel: 'your wallet',
      rowCode: 'Sticker Code',
      rowDrinkVal: 'Drink Value',
      rowCashback: (rate: number) => `Tier Cashback (${rate}%)`,
      tierUpMsg: (tierName: string) => `Congrats on reaching ${tierName} tier!`,
      tierUpBonus: (amt: string) => `+${amt} level-up bonus`,
      rowNewBalance: 'New Rewards Balance',
      backHomeUsePoints: 'Back to Menu & Redeem Points',
      noCodeTitle: 'Scan with Phone Camera',
      noCodeSubtitleBefore: 'Open your phone’s ',
      noCodeSubtitleStrong: 'Camera',
      noCodeSubtitleAfter:
        ' app and point it at the QR sticker on your Ủ LAB cup. Your phone will automatically open the cashback link.',
      guideStep1: 'Open the default Camera app on iPhone or Android',
      guideStep2: 'Point at the QR sticker on your Matcha / Cold Brew cup',
      guideStep3: 'Tap the link notification to credit points to your wallet',
      manualPlaceholder: 'Or enter the code printed below the sticker...',
      manualAria: 'QR sticker code',
      manualSubmit: 'Confirm',
      backToMenuArrow: '← Back to Order Menu',
      errorTitle: 'Unable to Claim Points',
      retryOtherCode: 'Try another sticker code',
      backToMenuShort: '← Back to Menu',
      loadingScan: 'Checking rewards link...',
      errInvalidCodeLink: 'This link does not contain a valid rewards code.',
      errInvalidPhone: 'Please enter a valid phone number (at least 9 digits)',
      demoMemberPrefix: 'Member',
    },
  },
} as const;

export function useI18n() {
  const locale = useLanguageStore((s) => s.locale);
  const setLocale = useLanguageStore((s) => s.setLocale);
  const toggleLocale = useLanguageStore((s) => s.toggleLocale);

  return {
    locale,
    setLocale,
    toggleLocale,
    isEn: locale === 'en',
    t: TRANSLATIONS[locale],
  };
}

const EN_CATEGORY_MAP: Record<string, { name: string; subtitle: string }> = {
  'cold-brew': {
    name: 'Cold Brew',
    subtitle: 'Size M / Size L · 18-hour slow cold extraction from Cầu Đất Arabica beans',
  },
  matcha: {
    name: 'Matcha',
    subtitle: 'Size M · Pure Fuji MK4 ceremonial green tea · Free switch Fresh / Oat Milk',
  },
  'cold-brew-chai': {
    name: 'Bottled Cold Brew',
    subtitle: 'Ready-to-pour glass bottles · 18-hour small-batch cold extraction',
  },
};

const EN_ITEM_MAP: Record<string, { name: string; description: string; tag?: string }> = {
  'original-cold-brew': {
    name: 'Original Cold Brew',
    description: '18-hour slow-steeped cold brew coffee',
    tag: '18h Steeped',
  },
  'cold-brew-cam-sa': {
    name: 'Orange Lemongrass Cold Brew',
    description: 'Bright golden orange paired with delicate lemongrass',
    tag: 'Signature',
  },
  'cold-brew-dau-tam': {
    name: 'Mulberry Cold Brew',
    description: 'Crisp, natural sweetness from ripe mulberries',
    tag: 'Mulberry',
  },
  'cold-brew-buoi-hong': {
    name: 'Pink Pomelo Cold Brew',
    description: 'Vibrant pink pomelo aroma, bright and refreshing',
    tag: 'Pink Pomelo',
  },
  'cold-brew-vai': {
    name: 'Lychee Cold Brew',
    description: 'Fragrant sweet lychee over smooth cold brew',
    tag: 'Lychee',
  },
  'cold-brew-chanh-vang': {
    name: 'Yellow Lemon Cold Brew',
    description: '18h cold brew brightened with zesty lemon syrup',
    tag: 'Refreshing',
  },
  'matcha-latte': {
    name: 'Matcha Latte',
    description: '5g matcha · Fresh Milk / Oat Milk',
    tag: 'Fuji MK4',
  },
  'matcha-kem-beo': {
    name: 'Cream Foam Matcha',
    description: '5g matcha · Fresh Milk / Oat Milk',
    tag: 'Signature',
  },
  'strawberry-matcha': {
    name: 'Strawberry Matcha',
    description: '5g matcha · Fresh Milk / Oat Milk',
    tag: 'Fresh Strawberry',
  },
  'matcha-cold-whisk': {
    name: 'Matcha Cold Whisk',
    description: '7g cold-whisked matcha · Fresh Milk / Oat Milk',
    tag: 'Special',
  },
  'cold-brew-chanh-vang-chai': {
    name: 'Yellow Lemon Cold Brew (Bottled)',
    description: 'Bottled Craft · 18h cold brew with zesty yellow lemon',
    tag: 'Bottled Craft',
  },
  'pure-black-cold-brew': {
    name: 'Pure Black Cold Brew',
    description: 'Zero Sugar · Pure 18h cold brew in a ready-to-pour bottle',
    tag: 'Zero Sugar',
  },
  'cold-brew-dau-tam-chai': {
    name: 'Mulberry Cold Brew (Bottled)',
    description: 'Bottled Craft · 18h cold brew infused with mulberry',
    tag: 'Mulberry',
  },
  'cold-brew-vanilla-chai': {
    name: 'Vanilla Cold Brew (Bottled)',
    description: 'Bottled Craft · Smooth 18h cold brew with creamy vanilla notes',
    tag: 'Vanilla',
  },
  'cold-brew-salted-caramel-chai': {
    name: 'Salted Caramel Cold Brew (Bottled)',
    description: 'Bottled Craft · 18h cold brew with rich salted caramel',
    tag: 'Salted Caramel',
  },
  'cold-brew-pistachio-chai': {
    name: 'Pistachio Cold Brew (Bottled)',
    description: 'Bottled Craft · 18h cold brew with roasted pistachio notes',
    tag: 'Pistachio',
  },
};

export function localizeCategory(
  cat: Pick<MenuCategory, 'slug' | 'name' | 'subtitle'>,
  locale: Locale
): { name: string; subtitle?: string } {
  if (locale === 'en') {
    const mapped = EN_CATEGORY_MAP[cat.slug];
    if (mapped) {
      return mapped;
    }
  }
  return { name: cat.name, subtitle: cat.subtitle };
}

export function localizeMenuItem(
  item: Pick<MenuItem, 'id' | 'name' | 'description' | 'tag' | 'category' | 'categorySlug'>,
  locale: Locale
): { name: string; description?: string; tag?: string; category: string } {
  if (locale === 'en') {
    const mapped = EN_ITEM_MAP[item.id];
    const mappedCat = EN_CATEGORY_MAP[item.categorySlug]?.name || item.category;
    if (mapped) {
      return {
        name: mapped.name,
        description: mapped.description,
        tag: mapped.tag || item.tag,
        category: mappedCat,
      };
    }
    return {
      name: item.name,
      description: item.description,
      tag: item.tag,
      category: mappedCat,
    };
  }
  return {
    name: item.name,
    description: item.description,
    tag: item.tag,
    category: item.category,
  };
}

export function localizeMilkOption(milk: MilkOption | string, locale: Locale): string {
  if (locale === 'en') {
    if (milk === 'Sữa thanh trùng') return 'Fresh Milk';
    if (milk === 'Sữa Oat') return 'Oat Milk';
  }
  return milk;
}

export function localizeAddonName(addon: Pick<MenuAddon, 'id' | 'name'>, locale: Locale): string {
  if (locale === 'en') {
    if (addon.id === 'kem-beo') return 'Cream Foam';
    if (addon.id === '1g-matcha-fuji') return '1g Fuji Matcha';
  }
  return addon.name;
}

export function localizeSizeLabel(
  label: string,
  locale: Locale,
  variant: 'card' | 'short' = 'card'
): string {
  const cleanLabel = label.replace(/\(|\)/g, '').replace('Lon ', '');
  if (cleanLabel === 'M') return 'Size M';
  if (cleanLabel === 'L') return 'Size L';
  if (cleanLabel === 'Chai') {
    if (locale === 'en') {
      return variant === 'card' ? 'Bottled' : 'Bottle';
    }
    return variant === 'card' ? 'Chai đóng sẵn' : 'Chai';
  }
  return cleanLabel;
}

export function localizeTierBonus(code: string, fallback: string, locale: Locale): string {
  if (locale === 'en') {
    const upper = code.toUpperCase();
    if (upper === 'MEMBER') return '10,000đ welcome bonus';
    if (upper === 'SILVER') return '+100,000đ level-up bonus';
    if (upper === 'GOLD') return '+200,000đ level-up bonus';
    if (upper === 'DIAMOND') return '+45,000đ/month';
  }
  return fallback;
}
