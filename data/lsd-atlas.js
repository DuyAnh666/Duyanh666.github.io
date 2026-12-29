/*
 * Du lieu Truc thoi gian, 13 ky Dai hoi Dang, Nghi quyet & Bang doi chieu van kien
 * Chuan theo Giao trinh Lich su Dang Cong san Viet Nam (Bo GD&DT, 2021).
 */
window.LSD_ATLAS = {
    stages: [
        { id: 'chuong1', shortLabel: '1930–1945', label: 'Giai đoạn 1930–1945: Đảng ra đời & Giành chính quyền' },
        { id: 'chuong2', shortLabel: '1945–1975', label: 'Giai đoạn 1945–1975: Hai cuộc kháng chiến & Thống nhất' },
        { id: 'chuong3', shortLabel: '1975–nay', label: 'Giai đoạn 1975–nay: Quá độ lên CNXH & Công cuộc Đổi mới' }
    ],

    types: [
        { id: 'congress', label: 'Đại hội Đảng' },
        { id: 'resolution', label: 'Hội nghị TW & Nghị quyết' },
        { id: 'platform', label: 'Cương lĩnh & Chỉ thị' },
        { id: 'turning_point', label: 'Chiến dịch & Bước ngoặt' }
    ],

    timeline: [
        {
            id: 'tl_1920_1925',
            year: '1920 – 1925',
            stage: 'chuong1',
            type: 'turning_point',
            title: 'Nguyễn Ái Quốc tìm đường cứu nước & thành lập Hội VNCMTN',
            location: 'Pháp – Quảng Châu (Trung Quốc)',
            summary: 'Chuyển biến từ chủ nghĩa yêu nước sang chủ nghĩa Mác – Lênin và chuẩn bị trực tiếp về tư tưởng, chính trị, tổ chức cho việc thành lập Đảng.',
            points: [
                '7/1920: Đọc Sơ thảo lần thứ nhất những luận cương về vấn đề dân tộc và thuộc địa của V.I. Lênin.',
                '12/1920: Dự Đại hội Tua, bỏ phiếu tán thành Quốc tế III, tham gia sáng lập Đảng Cộng sản Pháp — trở thành người cộng sản Việt Nam đầu tiên.',
                '6/1925: Thành lập Hội Việt Nam Cách mạng Thanh niên tại Quảng Châu, ra báo Thanh niên (21/6/1925).',
                '1927: Xuất bản tác phẩm Đường Kách mệnh — tập hợp bài giảng huấn luyện cán bộ cốt cán.'
            ],
            significance: 'Chấm dứt khủng hoảng về đường lối cứu nước, truyền bá chủ nghĩa Mác – Lênin vào phong trào công nhân và yêu nước.',
            keywords: ['Nguyễn Ái Quốc', 'Luận cương', 'Đại hội Tua', 'Hội Việt Nam Cách mạng Thanh niên', 'Đường Kách mệnh', 'báo Thanh niên', 'Quảng Châu'],
            fallbackTopics: ['c1_d1', 'c1_d2']
        },
        {
            id: 'tl_1930_02',
            year: '2/1930',
            stage: 'chuong1',
            type: 'platform',
            title: 'Hội nghị thành lập Đảng & Cương lĩnh chính trị đầu tiên',
            location: 'Cửu Long (Hương Cảng, Trung Quốc)',
            summary: 'Hợp nhất 3 tổ chức cộng sản thành Đảng Cộng sản Việt Nam (6/1 – 7/2/1930) và thông qua Cương lĩnh chính trị đầu tiên do Nguyễn Ái Quốc soạn thảo.',
            points: [
                'Thông qua Chánh cương vắn tắt, Sách lược vắn tắt, Chương trình tóm tắt và Điều lệ vắn tắt (hợp thành Cương lĩnh chính trị đầu tiên).',
                'Mục tiêu chiến lược: Làm tư sản dân quyền cách mạng và thổ địa cách mạng để đi tới xã hội cộng sản.',
                'Đặt nhiệm vụ giải phóng dân tộc lên hàng đầu (đánh đổ đế quốc Pháp và bọn phong kiến, làm cho nước Nam hoàn toàn độc lập).',
                'Lực lượng rộng rãi: công nhân, nông dân là gốc; liên minh tiểu tư sản, trí thức, trung nông; tranh thủ hoặc trung lập phú nông, trung tiểu địa chủ và tư sản dân tộc.'
            ],
            significance: 'Bước ngoặt vĩ đại của lịch sử cách mạng Việt Nam; sự kết hợp giữa chủ nghĩa Mác – Lênin với phong trào công nhân và phong trào yêu nước.',
            keywords: ['Cương lĩnh chính trị đầu tiên', 'Chánh cương vắn tắt', 'Sách lược vắn tắt', 'thành lập Đảng', 'Cửu Long', 'Hương Cảng', '2/1930', '3/2/1930'],
            fallbackTopics: ['c1_d1', 'c1_d2']
        },
        {
            id: 'tl_1930_10',
            year: '10/1930',
            stage: 'chuong1',
            type: 'platform',
            title: 'Hội nghị Trung ương 1 & Luận cương chính trị (10/1930)',
            location: 'Hương Cảng (Trung Quốc)',
            summary: 'Đổi tên Đảng thành Đảng Cộng sản Đông Dương, bầu Trần Phú làm Tổng Bí thư và thông qua Luận cương chính trị.',
            points: [
                'Khẳng định tính chất cách mạng Đông Dương là cách mạng tư sản dân quyền, sau đó tiến thẳng lên XHCN bỏ qua giai đoạn TBCN.',
                'Xác định hai nhiệm vụ chiến lược: đánh đổ phong kiến (thổ địa cách mạng) và đánh đổ đế quốc Pháp — có quan hệ khăng khít.',
                'Hạn chế lớn: Chưa nêu rõ mâu thuẫn chủ yếu là mâu thuẫn dân tộc; nặng về đấu tranh giai cấp và cách mạng ruộng đất; chưa đánh giá đúng vai trò của tiểu tư sản, tư sản dân tộc và bộ phận địa chủ yêu nước.'
            ],
            significance: 'Văn kiện quan trọng định hướng cao trào 1930–1931 nhưng còn chịu ảnh hưởng tả khuynh của Quốc tế Cộng sản.',
            keywords: ['Luận cương chính trị', 'Trần Phú', '10/1930', 'Đảng Cộng sản Đông Dương', 'Hội nghị lần thứ nhất'],
            fallbackTopics: ['c1_d3', 'c1_d4']
        },
        {
            id: 'tl_1930_1931',
            year: '1930 – 1931',
            stage: 'chuong1',
            type: 'turning_point',
            title: 'Cao trào cách mạng 1930–1931 & Xô viết Nghệ - Tĩnh',
            location: 'Cả nước (đỉnh cao Nghệ An, Hà Tĩnh)',
            summary: 'Cuộc tổng diễn tập đầu tiên dưới sự lãnh đạo của Đảng; chính quyền Xô viết kiểu mới lần đầu ra đời ở nông thôn Nghệ – Tĩnh.',
            points: [
                'Mở đầu từ 1/5/1930 (ngày Quốc tế Lao động), lan rộng toàn quốc và lên đỉnh cao ở Nghệ An, Hà Tĩnh.',
                'Chính quyền Xô viết bãi bỏ thuế vô lý, chia ruộng đất công, xóa nạn mù chữ, thành lập tự vệ đỏ.',
                'Tháng 4/1931, Quốc tế Cộng sản công nhận Đảng Cộng sản Đông Dương là chi bộ độc lập.'
            ],
            significance: 'Khẳng định năng lực lãnh đạo của Đảng và khối liên minh công – nông vững chắc.',
            keywords: ['Xô viết Nghệ', '1930-1931', '1930–1931', 'Nghệ - Tĩnh', 'tổng diễn tập đầu tiên'],
            fallbackTopics: ['c1_d3', 'c1_d4']
        },
        {
            id: 'tl_1935_dh1',
            year: '3/1935',
            stage: 'chuong1',
            type: 'congress',
            title: 'Đại hội đại biểu toàn quốc lần thứ I của Đảng',
            location: 'Ma Cao (Trung Quốc)',
            summary: 'Đánh dấu sự khôi phục hệ thống tổ chức Đảng từ Trung ương đến địa phương sau đợt khủng bố trắng 1931–1932.',
            points: [
                'Bầu Ban Chấp hành Trung ương mới do Lê Hồng Phong làm Tổng Bí thư.',
                'Đề ra 3 nhiệm vụ trước mắt: củng cố và phát triển Đảng; thu phục quảng đại quần chúng; chống chiến tranh đế quốc.',
                'Hạn chế: Chưa đề ra chủ trương chiến lược phù hợp với nguy cơ phát xít và chưa đặt nhiệm vụ giải phóng dân tộc lên hàng đầu.'
            ],
            significance: 'Khôi phục cơ quan lãnh đạo thống nhất của Đảng trên toàn Đông Dương.',
            keywords: ['Đại hội I', 'Đại hội lần thứ nhất', 'Ma Cao', 'Lê Hồng Phong', '3/1935'],
            fallbackTopics: ['c1_d3', 'c1_d4']
        },
        {
            id: 'tl_1936_1939',
            year: '1936 – 1939',
            stage: 'chuong1',
            type: 'resolution',
            title: 'Phong trào Dân chủ 1936–1939 & HNTW 2 (7/1936)',
            location: 'Thượng Hải / Toàn quốc',
            summary: 'Chuyển hướng đấu tranh đòi dân sinh, dân chủ, cơm áo, hòa bình; chống phát xít và phản động thuộc địa.',
            points: [
                'HNTW 2 (7/1936) do Lê Hồng Phong chủ trì: Tạm gác khẩu hiệu "Đánh đổ đế quốc Pháp" và "Tịch thu ruộng đất của địa chủ chia cho dân cày".',
                'Thành lập Mặt trận Thống nhất nhân dân phản đế Đông Dương (3/1938 đổi thành Mặt trận Dân chủ Đông Dương).',
                'Kết hợp hình thức đấu tranh công khai, hợp pháp (báo chí, nghị trường, Đông Dương Đại hội) với bí mật; tác phẩm Tự chỉ trích của Nguyễn Văn Cừ (7/1939).'
            ],
            significance: 'Cuộc tổng diễn tập thứ hai; xây dựng được đội quân chính trị quần chúng hàng triệu người.',
            keywords: ['1936-1939', '1936–1939', 'Mặt trận Dân chủ', 'dân sinh, dân chủ', 'Tự chỉ trích', 'Nguyễn Văn Cừ', '7/1936'],
            fallbackTopics: ['c1_d3', 'c1_d4']
        },
        {
            id: 'tl_1939_tw6',
            year: '11/1939',
            stage: 'chuong1',
            type: 'resolution',
            title: 'Hội nghị Trung ương 6 — Mở đầu chuyển hướng chiến lược',
            location: 'Bà Điểm (Hóc Môn, Gia Định)',
            summary: 'Chiến tranh thế giới thứ II bùng nổ; Đảng đặt nhiệm vụ giải phóng dân tộc lên hàng đầu và chuyển vào hoạt động bí mật.',
            points: [
                'Do Tổng Bí thư Nguyễn Văn Cừ chủ trì.',
                'Khẳng định: "Bước đường sinh tồn của các dân tộc Đông Dương không có con đường nào khác hơn là con đường đánh đổ đế quốc Pháp, chống tất cả ách ngoại xâm".',
                'Tạm gác khẩu hiệu cách mạng ruộng đất, chỉ tịch thu ruộng đất của đế quốc và địa chủ phản bội quyền lợi dân tộc.',
                'Chủ trương thành lập Mặt trận Thống nhất dân tộc phản đế Đông Dương.'
            ],
            significance: 'Mở đầu cho quá trình chuyển hướng chỉ đạo chiến lược giải phóng dân tộc (1939–1941).',
            keywords: ['Hội nghị Trung ương 6', 'Bà Điểm', '11/1939', 'chuyển hướng chỉ đạo', 'phản đế Đông Dương'],
            fallbackTopics: ['c1_d5', 'c1_d6']
        },
        {
            id: 'tl_1940_tw7',
            year: '11/1940',
            stage: 'chuong1',
            type: 'resolution',
            title: 'Hội nghị Trung ương 7 — Xác định kẻ thù Pháp – Nhật',
            location: 'Đình Bảng (Từ Sơn, Bắc Ninh)',
            summary: 'Nhật vào Đông Dương (9/1940); Hội nghị xác định nhân dân chịu cảnh "một cổ hai tròng" Pháp – Nhật.',
            points: [
                'Cử Trường Chinh làm Quyền Tổng Bí thư.',
                'Khẳng định kẻ thù chính là đế quốc phát xít Pháp – Nhật.',
                'Chủ trương duy trì Đội du kích Bắc Sơn, xây dựng căn cứ địa Bắc Sơn – Vũ Nhai; quyết định hoãn khởi nghĩa Nam Kỳ (nhưng lệnh chưa kịp tới nơi).'
            ],
            significance: 'Tiếp tục hoàn chỉnh chủ trương chuyển hướng chiến lược, nhưng vẫn còn trăn trở về phạm vi liên bang Đông Dương.',
            keywords: ['Hội nghị Trung ương 7', 'Đình Bảng', '11/1940', 'Bắc Sơn', 'Nam Kỳ'],
            fallbackTopics: ['c1_d5', 'c1_d6']
        },
        {
            id: 'tl_1941_tw8',
            year: '5/1941',
            stage: 'chuong1',
            type: 'resolution',
            title: 'Hội nghị Trung ương 8 — Hoàn chỉnh chuyển hướng & lập Việt Minh',
            location: 'Pác Bó (Hà Quảng, Cao Bằng)',
            summary: 'Nguyễn Ái Quốc trực tiếp chủ trì sau 30 năm bôn ba; hoàn chỉnh đường lối giải phóng dân tộc và thành lập Mặt trận Việt Minh.',
            points: [
                'Khẳng định mâu thuẫn chủ yếu cấp bách nhất là giữa dân tộc Việt Nam với đế quốc phát xít Pháp – Nhật.',
                'Giải quyết vấn đề dân tộc trong khuôn khổ từng nước ở Đông Dương (thành lập Mặt trận Việt Minh ở Việt Nam ngày 19/5/1941).',
                'Xác định chuẩn bị khởi nghĩa vũ trang là nhiệm vụ trung tâm; đi từ khởi nghĩa từng phần tiến lên tổng khởi nghĩa.',
                'Bầu Trường Chinh làm Tổng Bí thư chính thức; lập nước Việt Nam Dân chủ Cộng hòa sau khi giành độc lập.'
            ],
            significance: 'Ngọn cờ quyết định thắng lợi của Cách mạng Tháng Tám năm 1945; trở lại đầy đủ tinh thần Cương lĩnh 2/1930.',
            keywords: ['Hội nghị Trung ương 8', 'Pác Bó', 'Việt Minh', '5/1941', '19/5/1941', 'khởi nghĩa từng phần'],
            fallbackTopics: ['c1_d5', 'c1_d6']
        },
        {
            id: 'tl_1945_03',
            year: '12/3/1945',
            stage: 'chuong1',
            type: 'platform',
            title: 'Chỉ thị "Nhật – Pháp bắn nhau và hành động của chúng ta"',
            location: 'Đình Bảng (Bắc Ninh)',
            summary: 'Ban Thường vụ Trung ương họp ngay sau cuộc đảo chính Nhật lật Pháp (9/3/1945), phát động cao trào kháng Nhật cứu nước.',
            points: [
                'Xác định kẻ thù chính, cụ thể, trước mắt và duy nhất lúc này là phát xít Nhật.',
                'Thay khẩu hiệu "Đánh đuổi Pháp – Nhật" bằng "Đánh đuổi phát xít Nhật".',
                'Đề ra khẩu hiệu hành động "Phá kho thóc, giải quyết nạn đói" để thu hút hàng triệu quần chúng.',
                'Phát động cao trào kháng Nhật cứu nước làm tiền đề cho Tổng khởi nghĩa.'
            ],
            significance: 'Thể hiện sự nhạy bén tuyệt vời về chỉ đạo chiến lược và nắm bắt thời cơ của Đảng.',
            keywords: ['Nhật - Pháp bắn nhau', 'Nhật – Pháp bắn nhau', '12/3/1945', '9/3/1945', 'phá kho thóc', 'kháng Nhật cứu nước'],
            fallbackTopics: ['c1_d7', 'c1_d8']
        },
        {
            id: 'tl_1945_08',
            year: '8/1945 – 2/9/1945',
            stage: 'chuong1',
            type: 'turning_point',
            title: 'Hội nghị Tân Trào & Cách mạng Tháng Tám thành công',
            location: 'Tân Trào (Tuyên Quang) → Hà Nội',
            summary: 'Chớp thời cơ ngàn năm có một khi Nhật đầu hàng Đồng minh (15/8/1945), lãnh đạo Tổng khởi nghĩa giành chính quyền toàn quốc trong 15 ngày.',
            points: [
                '13–15/8/1945: Hội nghị toàn quốc của Đảng ở Tân Trào quyết định phát động Tổng khởi nghĩa theo 3 nguyên tắc: tập trung, thống nhất, kịp thời.',
                '16/8/1945: Đại hội Quốc dân Tân Trào lập Ủy ban Dân tộc Giải phóng Việt Nam do Hồ Chí Minh làm Chủ tịch.',
                'Giành chính quyền thắng lợi tại Hà Nội (19/8), Huế (23/8), Sài Gòn (25/8).',
                '2/9/1945: Chủ tịch Hồ Chí Minh đọc Tuyên ngôn Độc lập tại Quảng trường Ba Đình, khai sinh nước Việt Nam Dân chủ Cộng hòa.'
            ],
            significance: 'Mở ra kỷ nguyên mới: kỷ nguyên độc lập dân tộc gắn liền với chủ nghĩa xã hội.',
            keywords: ['Tân Trào', 'Tổng khởi nghĩa', 'Cách mạng Tháng Tám', '2/9/1945', 'Tuyên ngôn Độc lập', '19/8'],
            fallbackTopics: ['c1_d7', 'c1_d8']
        },
        {
            id: 'tl_1945_11',
            year: '25/11/1945',
            stage: 'chuong2',
            type: 'platform',
            title: 'Chỉ thị "Kháng chiến kiến quốc"',
            location: 'Hà Nội',
            summary: 'Văn kiện định hướng toàn diện để bảo vệ chính quyền cách mạng non trẻ trong tình thế "ngàn cân treo sợi tóc".',
            points: [
                'Xác định kẻ thù chính của nhân dân ta lúc này là thực dân Pháp xâm lược.',
                'Đề ra 4 nhiệm vụ cấp bách: củng cố chính quyền; chống thực dân Pháp xâm lược; bài trừ nội phản; cải thiện đời sống nhân dân.',
                'Khẩu hiệu: "Dân tộc trên hết, Tổ quốc trên hết".',
                'Ngoại giao: "Thêm bạn bớt thù", với Tưởng thực hiện "Hoa – Việt thân thiện", với Pháp "Độc lập về chính trị, nhân nhượng về kinh tế".'
            ],
            significance: 'Kim chỉ nam giúp cách mạng vượt qua thù trong giặc ngoài, diệt giặc đói, giặc dốt và tổ chức Tổng tuyển cử (6/1/1946).',
            keywords: ['Kháng chiến kiến quốc', '25/11/1945', 'ngàn cân treo sợi tóc', 'giặc đói', 'Tổng tuyển cử'],
            fallbackTopics: ['c2_d1', 'c2_d2', 'c2_d3']
        },
        {
            id: 'tl_1946_03_09',
            year: '6/3/1946 & 14/9/1946',
            stage: 'chuong2',
            type: 'turning_point',
            title: 'Sách lược hòa hoãn: Hiệp định Sơ bộ & Tạm ước 14/9',
            location: 'Hà Nội – Phôngtennơblô (Pháp)',
            summary: 'Hòa với Pháp để đuổi 20 vạn quân Tưởng về nước, tranh thủ thời gian quý báu chuẩn bị cho cuộc kháng chiến lâu dài.',
            points: [
                '3/3/1946: Chỉ thị "Hòa để tiến" mở đường cho ký kết Hiệp định Sơ bộ (6/3/1946).',
                'Hiệp định Sơ bộ (6/3/1946): Pháp công nhận Việt Nam là quốc gia tự do trong Liên bang Đông Dương; ta cho 15.000 quân Pháp ra Bắc thay quân Tưởng trong 5 năm.',
                '14/9/1946: Chủ tịch Hồ Chí Minh ký Tạm ước với Chính phủ Pháp, tiếp tục nhân nhượng một số quyền lợi kinh tế – văn hóa để kéo dài hòa bình.'
            ],
            significance: 'Mẫu mực về nghệ thuật "dĩ bất biến, ứng vạn biến" và phân hóa, cô lập kẻ thù.',
            keywords: ['Hiệp định Sơ bộ', '6/3/1946', 'Tạm ước', '14/9/1946', 'Hòa để tiến', 'dĩ bất biến'],
            fallbackTopics: ['c2_d1', 'c2_d2']
        },
        {
            id: 'tl_1946_12',
            year: '19/12/1946',
            stage: 'chuong2',
            type: 'platform',
            title: 'Toàn quốc kháng chiến & Đường lối kháng chiến chống Pháp',
            location: 'Vạn Phúc (Hà Đông, Hà Nội)',
            summary: 'Pháp gửi tối hậu thư đòi tước vũ khí tự vệ; Đảng phát động Toàn quốc kháng chiến với đường lối toàn dân, toàn diện, lâu dài, tự lực cánh sinh.',
            points: [
                '3 văn kiện cốt lõi hợp thành đường lối kháng chiến: Chỉ thị Toàn dân kháng chiến (12/12/1946), Lời kêu gọi Toàn quốc kháng chiến (19/12/1946), tác phẩm Kháng chiến nhất định thắng lợi của Trường Chinh (1947).',
                'Phương châm: Toàn dân, toàn diện, lâu dài và dựa vào sức mình là chính.',
                'Quân dân Hà Nội giam chân địch 60 ngày đêm với tinh thần "Quyết tử để Tổ quốc quyết sinh".'
            ],
            significance: 'Tạo cơ sở lý luận và thực tiễn vững chắc cho thắng lợi suốt 9 năm kháng chiến chống Pháp.',
            keywords: ['Toàn quốc kháng chiến', '19/12/1946', 'Kháng chiến nhất định thắng lợi', 'toàn dân, toàn diện', 'Quyết tử'],
            fallbackTopics: ['c2_d3', 'c2_d4']
        },
        {
            id: 'tl_1951_dh2',
            year: '2/1951',
            stage: 'chuong2',
            type: 'congress',
            title: 'Đại hội đại biểu toàn quốc lần thứ II & Chính cương 1951',
            location: 'Chiêm Hóa (Tuyên Quang)',
            summary: 'Đại hội kháng chiến thắng lợi: Đảng ra hoạt động công khai với tên Đảng Lao động Việt Nam và thông qua bản Cương lĩnh thứ 3.',
            points: [
                'Mỗi nước Đông Dương (Việt Nam, Lào, Campuchia) thành lập một Đảng cách mạng riêng phù hợp đặc điểm dân tộc.',
                'Bầu Hồ Chí Minh làm Chủ tịch Đảng, Trường Chinh làm Tổng Bí thư.',
                'Thông qua Chính cương của Đảng Lao động Việt Nam: xác định tính chất xã hội Việt Nam gồm 3 tính chất (dân chủ nhân dân, một phần thuộc địa và nửa phong kiến).',
                'Nhiệm vụ cơ bản: đánh đuổi đế quốc xâm lược, xóa bỏ di tích phong kiến, phát triển chế độ dân chủ nhân dân gây cơ sở cho CNXH.'
            ],
            significance: 'Hoàn thiện đường lối cách mạng dân tộc dân chủ nhân dân, thúc đẩy kháng chiến đi tới thắng lợi quyết định.',
            keywords: ['Đại hội II', 'Đại hội lần thứ II', '2/1951', 'Đảng Lao động Việt Nam', 'Chính cương', 'Chiêm Hóa'],
            fallbackTopics: ['c2_d5', 'c2_d6', 'c2_d7']
        },
        {
            id: 'tl_1954_dbp',
            year: '7/5/1954 & 21/7/1954',
            stage: 'chuong2',
            type: 'turning_point',
            title: 'Chiến thắng Điện Biên Phủ & Hiệp định Giơnevơ',
            location: 'Điện Biên Phủ – Giơnevơ (Thụy Sĩ)',
            summary: 'Đập tan tập đoàn cứ điểm mạnh nhất Đông Dương của Pháp (sau 56 ngày đêm), buộc Pháp ký Hiệp định Giơnevơ chấm dứt chiến tranh.',
            points: [
                'Chiến cuộc Đông – Xuân 1953–1954 làm phá sản Kế hoạch Nava; Đại tướng Võ Nguyên Giáp chuyển phương châm từ "đánh nhanh, thắng nhanh" sang "đánh chắc, tiến chắc".',
                '7/5/1954: Toàn thắng chiến dịch Điện Biên Phủ — "lừng lẫy năm châu, chấn động địa cầu".',
                '21/7/1954: Ký Hiệp định Giơnevơ công nhận độc lập, chủ quyền, thống nhất và toàn vẹn lãnh thổ 3 nước Đông Dương; lấy vĩ tuyến 17 làm giới tuyến quân sự tạm thời.'
            ],
            significance: 'Miền Bắc hoàn toàn giải phóng, tiến lên CNXH làm hậu phương lớn cho tiền tuyến miền Nam.',
            keywords: ['Điện Biên Phủ', '7/5/1954', 'Giơnevơ', '21/7/1954', 'Nava', 'đánh chắc, tiến chắc'],
            fallbackTopics: ['c2_d5', 'c2_d6', 'c2_d7']
        },
        {
            id: 'tl_1959_tw15',
            year: '1/1959',
            stage: 'chuong2',
            type: 'resolution',
            title: 'Hội nghị Trung ương 15 (khóa II) — Mở đường cho Đồng khởi',
            location: 'Hà Nội',
            summary: 'Quyết định chuyển cách mạng miền Nam từ đấu tranh chính trị sang kết hợp đấu tranh chính trị với khởi nghĩa vũ trang.',
            points: [
                'Nhiệm vụ cơ bản của cách mạng miền Nam là giải phóng miền Nam khỏi ách thống trị đế quốc và phong kiến, thực hiện độc lập dân tộc và người cày có ruộng.',
                'Con đường phát triển cơ bản là khởi nghĩa giành chính quyền về tay nhân dân (kết hợp đấu tranh chính trị là chủ yếu với đấu tranh vũ trang).',
                'Dẫn đến phong trào Đồng khởi (1959–1960, tiêu biểu ở Bến Tre) và sự ra đời Mặt trận Dân tộc giải phóng miền Nam Việt Nam (20/12/1960).'
            ],
            significance: 'Nghị quyết mang tính bước ngoặt, đưa cách mạng miền Nam từ thế giữ gìn lực lượng sang thế tiến công.',
            keywords: ['Hội nghị Trung ương 15', 'Nghị quyết 15', '1/1959', 'Đồng khởi', 'Bến Tre', '20/12/1960'],
            fallbackTopics: ['c2_d8', 'c2_d9', 'c3_d1']
        },
        {
            id: 'tl_1960_dh3',
            year: '9/1960',
            stage: 'chuong2',
            type: 'congress',
            title: 'Đại hội đại biểu toàn quốc lần thứ III — Hai chiến lược hai miền',
            location: 'Hà Nội',
            summary: 'Đề ra đường lối tiến hành đồng thời hai chiến lược cách mạng ở hai miền Nam – Bắc vì mục tiêu chung thống nhất Tổ quốc.',
            points: [
                'Bầu Hồ Chí Minh làm Chủ tịch Đảng, Lê Duẩn làm Bí thư thứ nhất Ban Chấp hành Trung ương.',
                'Cách mạng XHCN ở miền Bắc giữ vai trò QUYẾT ĐỊNH NHẤT đối với sự phát triển toàn bộ cách mạng Việt Nam.',
                'Cách mạng dân tộc dân chủ nhân dân ở miền Nam giữ vai trò QUYẾT ĐỊNH TRỰC TIẾP đối với sự nghiệp giải phóng miền Nam.',
                'Thông qua Kế hoạch 5 năm lần thứ nhất (1961–1965) xây dựng cơ sở vật chất – kỹ thuật bước đầu cho CNXH ở miền Bắc.'
            ],
            significance: 'Đại hội xây dựng CNXH ở miền Bắc và đấu tranh hòa bình thống nhất nước nhà.',
            keywords: ['Đại hội III', 'Đại hội lần thứ III', '9/1960', 'quyết định nhất', 'quyết định trực tiếp', 'Lê Duẩn', 'hai chiến lược'],
            fallbackTopics: ['c2_d8', 'c2_d9', 'c3_d1', 'c3_d2']
        },
        {
            id: 'tl_1965_tw11_12',
            year: '3/1965 & 12/1965',
            stage: 'chuong2',
            type: 'resolution',
            title: 'Hội nghị Trung ương 11 & 12 (khóa III) — Chống Mỹ cứu nước cả nước',
            location: 'Hà Nội',
            summary: 'Mỹ đổ quân viễn chinh vào miền Nam (Chiến tranh cục bộ) và đánh phá miền Bắc; Đảng xác định chống Mỹ cứu nước là nhiệm vụ thiêng liêng của cả dân tộc.',
            points: [
                'Nhận định đúng so sánh lực lượng: Mỹ đông quân, mạnh vũ khí nhưng thua về chính trị và ở thế bị động chiến lược.',
                'Phương châm chiến lược: Đánh lâu dài, dựa vào sức mình là chính, càng đánh càng mạnh; kết hợp đấu tranh quân sự với chính trị và ngoại giao (ba mũi giáp công, ba vùng chiến lược).',
                'Miền Bắc chuyển hướng kinh tế thời chiến, vừa sản xuất vừa chiến đấu, chi viện tối đa cho miền Nam.'
            ],
            significance: 'Thể hiện quyết tâm sắt đá "Không có gì quý hơn độc lập, tự do" (17/7/1966), tạo cơ sở đánh bại Chiến tranh cục bộ.',
            keywords: ['Hội nghị Trung ương 11', 'Hội nghị Trung ương 12', '1965', 'Chiến tranh cục bộ', 'Không có gì quý hơn độc lập'],
            fallbackTopics: ['c2_d8', 'c2_d9', 'c3_d2']
        },
        {
            id: 'tl_1973_pari_tw21',
            year: '1/1973 & 7/1973',
            stage: 'chuong2',
            type: 'resolution',
            title: 'Hiệp định Pari (27/1/1973) & Hội nghị Trung ương 21 (7/1973)',
            location: 'Pari (Pháp) – Hà Nội',
            summary: 'Sau chiến thắng "Điện Biên Phủ trên không" (12/1972), Mỹ ký Hiệp định Pari rút quân; HNTW 21 kiên quyết tiếp tục con đường bạo lực cách mạng.',
            points: [
                '27/1/1973: Ký Hiệp định Pari — Mỹ cam kết tôn trọng độc lập, chủ quyền, rút hết quân viễn chinh ("Đánh cho Mỹ cút").',
                '7/1973: HNTW 21 (khóa III) xác định kẻ thù vẫn là đế quốc Mỹ và tập đoàn Nguyễn Văn Thiệu; con đường cách mạng miền Nam vẫn là con đường bạo lực cách mạng.',
                'Khẩu hiệu hành động: Nắm vững thời cơ, giữ vững đường lối chiến lược tiến công trên cả 3 mặt trận quân sự, chính trị, ngoại giao.'
            ],
            significance: 'Chặn đứng tư tưởng ảo tưởng hòa bình, tạo đà trực tiếp cho Tổng tiến công mùa Xuân 1975.',
            keywords: ['Hiệp định Pari', '27/1/1973', 'Hội nghị Trung ương 21', '7/1973', 'Điện Biên Phủ trên không', 'bạo lực cách mạng'],
            fallbackTopics: ['c2_d8', 'c2_d9', 'c3_d3']
        },
        {
            id: 'tl_1975_04',
            year: '30/4/1975',
            stage: 'chuong2',
            type: 'turning_point',
            title: 'Đại thắng mùa Xuân 1975 & Thống nhất đất nước',
            location: 'Tây Nguyên – Huế – Đà Nẵng – Sài Gòn',
            summary: 'Chiến dịch Hồ Chí Minh lịch sử kết thúc thắng lợi 21 năm kháng chiến chống Mỹ, giải phóng hoàn toàn miền Nam, thống nhất Tổ quốc.',
            points: [
                'Bộ Chính trị đề ra kế hoạch giải phóng miền Nam trong 2 năm (1975–1976), nhưng nếu thời cơ đến thì giải phóng ngay trong năm 1975.',
                '3 chiến dịch lớn liên tiếp: Tây Nguyên (4–24/3), Huế – Đà Nẵng (21–29/3), Chiến dịch Hồ Chí Minh (26–30/4/1975).',
                '4/1976: Tổng tuyển cử bầu Quốc hội chung của nước Việt Nam thống nhất; 7/1976 đổi tên nước thành Cộng hòa Xã hội Chủ nghĩa Việt Nam.'
            ],
            significance: 'Kết thúc 30 năm chiến tranh giải phóng dân tộc (1945–1975), đưa cả nước bước vào kỷ nguyên độc lập, thống nhất, đi lên CNXH.',
            keywords: ['30/4/1975', 'Chiến dịch Hồ Chí Minh', 'Đại thắng mùa Xuân 1975', 'Tây Nguyên', 'thống nhất đất nước'],
            fallbackTopics: ['c2_d8', 'c2_d9', 'c3_d3']
        },
        {
            id: 'tl_1976_dh4',
            year: '12/1976',
            stage: 'chuong3',
            type: 'congress',
            title: 'Đại hội đại biểu toàn quốc lần thứ IV — Đổi tên Đảng & cả nước đi lên CNXH',
            location: 'Hà Nội',
            summary: 'Đại hội toàn thắng của sự nghiệp giải phóng dân tộc; đổi tên thành Đảng Cộng sản Việt Nam và đề ra đường lối đưa cả nước quá độ lên CNXH.',
            points: [
                'Đổi tên Đảng Lao động Việt Nam thành Đảng Cộng sản Việt Nam; bầu Lê Duẩn làm Tổng Bí thư.',
                'Đề ra đường lối chung cách mạng XHCN (nắm vững chuyên chính vô sản, tiến hành đồng thời 3 cuộc cách mạng: quan hệ sản xuất, KHKT là then chốt, tư tưởng – văn hóa).',
                'Hạn chế: Còn nóng vội, chủ quan duy ý chí trong cải tạo XHCN và ưu tiên phát triển công nghiệp nặng vượt quá khả năng kinh tế.'
            ],
            significance: 'Xác lập thống nhất định hướng XHCN trên phạm vi cả nước.',
            keywords: ['Đại hội IV', 'Đại hội lần thứ IV', '12/1976', '3 cuộc cách mạng', 'Đảng Cộng sản Việt Nam'],
            fallbackTopics: ['c3_d4', 'c3_d5']
        },
        {
            id: 'tl_1979_1981',
            year: '8/1979 & 1/1981',
            stage: 'chuong3',
            type: 'resolution',
            title: 'Bước đột phá đầu tiên về kinh tế: HNTW 6 (khóa IV) & Chỉ thị 100',
            location: 'Hà Nội',
            summary: 'Những tìm tòi khảo nghiệm đầu tiên tháo gỡ cơ chế kế hoạch hóa tập trung bao cấp trong sản xuất nông nghiệp và công nghiệp.',
            points: [
                'HNTW 6 khóa IV (8/1979): Bước đột phá đầu tiên đổi mới kinh tế — chủ trương "làm cho sản xuất bung ra", khắc phục khuyết điểm quản lý kinh tế.',
                'Chỉ thị 100-CT/TW (13/1/1981): Khoán sản phẩm đến nhóm và người lao động trong hợp tác xã nông nghiệp ("Khoán 100").',
                'Quyết định 25-CP & 26-CP (1/1981): Mở rộng quyền chủ động sản xuất kinh doanh cho xí nghiệp quốc doanh (kế hoạch 3 phần).'
            ],
            significance: 'Tiền đề thực tiễn cực kỳ quan trọng chuẩn bị cho bước ngoặt Đổi mới tại Đại hội VI.',
            keywords: ['Hội nghị Trung ương 6', 'bung ra', 'Chỉ thị 100', 'Khoán 100', '1979', '1981', '25-CP'],
            fallbackTopics: ['c3_d4', 'c3_d5']
        },
        {
            id: 'tl_1982_dh5',
            year: '3/1982',
            stage: 'chuong3',
            type: 'congress',
            title: 'Đại hội đại biểu toàn quốc lần thứ V — Chặng đường đầu tiên',
            location: 'Hà Nội',
            summary: 'Xác định Việt Nam đang ở chặng đường đầu tiên của thời kỳ quá độ, coi nông nghiệp là mặt trận hàng đầu.',
            points: [
                'Đề ra hai nhiệm vụ chiến lược: xây dựng thành công CNXH và bảo vệ vững chắc Tổ quốc Việt Nam XHCN.',
                'Điều chỉnh cơ cấu đầu tư: Coi nông nghiệp là mặt trận hàng đầu, kết hợp nông nghiệp – công nghiệp hàng tiêu dùng – công nghiệp nặng.',
                'HNTW 8 khóa V (6/1985): Bước đột phá thứ hai — quyết định xóa bỏ cơ chế tập trung quan liêu bao cấp, lấy giá – lương – tiền làm khâu đột phá.',
                'Kết luận Bộ Chính trị (8/1986): Bước đột phá thứ ba về cơ cấu sản xuất, cải tạo XHCN và cơ chế quản lý.'
            ],
            significance: 'Tạo chuyển biến nhận thức căn bản trước thềm Đại hội VI.',
            keywords: ['Đại hội V', 'Đại hội lần thứ V', '3/1982', 'chặng đường đầu tiên', 'nông nghiệp là mặt trận hàng đầu', 'giá - lương - tiền', 'HNTW 8 khóa V'],
            fallbackTopics: ['c3_d4', 'c3_d5']
        },
        {
            id: 'tl_1986_dh6',
            year: '12/1986',
            stage: 'chuong3',
            type: 'congress',
            title: 'Đại hội đại biểu toàn quốc lần thứ VI — Khởi xướng Đổi mới toàn diện',
            location: 'Hà Nội',
            summary: 'Bước ngoặt lịch sử mở ra thời kỳ Đổi mới toàn diện đất nước với tinh thần "nhìn thẳng vào sự thật, đánh giá đúng sự thật, nói rõ sự thật".',
            points: [
                'Bầu Nguyễn Văn Linh làm Tổng Bí thư; rút ra 4 bài học kinh nghiệm lớn (trong đó bài học đầu tiên là "lấy dân làm gốc").',
                'Đổi mới tư duy, trước hết là tư duy kinh tế: xóa bỏ cơ chế tập trung quan liêu bao cấp, phát triển nền kinh tế nhiều thành phần.',
                'Thực hiện 3 chương trình kinh tế lớn: Lương thực – thực phẩm, Hàng tiêu dùng, Hàng xuất khẩu.',
                'Nghị quyết 10-NQ/TW (4/1988 — "Khoán 10"): Giao quyền sử dụng ruộng đất ổn định lâu dài cho hộ nông dân, giúp Việt Nam từ thiếu ăn trở thành nước xuất khẩu gạo (1989).'
            ],
            significance: 'Đưa đất nước thoát khỏi khủng hoảng KT-XH và đặt nền móng cho nền kinh tế thị trường định hướng XHCN.',
            keywords: ['Đại hội VI', 'Đại hội lần thứ VI', '12/1986', 'Đổi mới', 'Nguyễn Văn Linh', 'lấy dân làm gốc', 'Khoán 10', 'Nghị quyết 10', '3 chương trình kinh tế'],
            fallbackTopics: ['c3_d4', 'c3_d5', 'c3_d6']
        },
        {
            id: 'tl_1991_dh7',
            year: '6/1991',
            stage: 'chuong3',
            type: 'congress',
            title: 'Đại hội đại biểu toàn quốc lần thứ VII & Cương lĩnh năm 1991',
            location: 'Hà Nội',
            summary: 'Thông qua Cương lĩnh xây dựng đất nước trong thời kỳ quá độ lên CNXH (Cương lĩnh 1991) trong bối cảnh hệ thống XHCN ở Liên Xô – Đông Âu khủng hoảng.',
            points: [
                'Bầu Đỗ Mười làm Tổng Bí thư; lần đầu khẳng định Đảng lấy chủ nghĩa Mác – Lênin và tư tưởng Hồ Chí Minh làm nền tảng tư tưởng, kim chỉ nam cho hành động.',
                'Cương lĩnh 1991 nêu 6 đặc trưng của xã hội XHCN mà nhân dân ta xây dựng và 7 phương hướng cơ bản.',
                'Thông qua Chiến lược ổn định và phát triển KT-XH đến năm 2000 (mục tiêu tăng gấp đôi GDP).',
                'Đối ngoại: "Việt Nam muốn là bạn với tất cả các nước trong cộng đồng thế giới, phấn đấu vì hòa bình, độc lập và phát triển".'
            ],
            significance: 'Giữ vững định hướng XHCN và cụ thể hóa đường lối Đổi mới thành Cương lĩnh chiến lược.',
            keywords: ['Đại hội VII', 'Đại hội lần thứ VII', 'Cương lĩnh 1991', 'Cương lĩnh năm 1991', '6 đặc trưng', '7 phương hướng', 'Đỗ Mười', 'tư tưởng Hồ Chí Minh'],
            fallbackTopics: ['c3_d4', 'c3_d5', 'c3_d6']
        },
        {
            id: 'tl_1996_dh8',
            year: '6/1996',
            stage: 'chuong3',
            type: 'congress',
            title: 'Đại hội VIII (6/1996) & NQ TW 5 khóa VIII (7/1998) về Văn hóa',
            location: 'Hà Nội',
            summary: 'Khẳng định nước ta đã ra khỏi khủng hoảng KT-XH, chuyển sang thời kỳ mới: đẩy mạnh công nghiệp hóa, hiện đại hóa đất nước.',
            points: [
                'Bầu Đỗ Mười tiếp tục làm Tổng Bí thư (từ HNTW 4 tháng 12/1997 bầu Lê Khả Phiêu).',
                'Đề ra 6 quan điểm về CNH, HĐH; khẳng định giáo dục – đào tạo cùng khoa học – công nghệ là quốc sách hàng đầu.',
                'HNTW 5 khóa VIII (7/1998): Ban hành Nghị quyết xây dựng và phát triển nền văn hóa Việt Nam tiên tiến, đậm đà bản sắc dân tộc — "Văn hóa là nền tảng tinh thần của xã hội, vừa là mục tiêu vừa là động lực".'
            ],
            significance: 'Mở đầu giai đoạn đẩy mạnh CNH, HĐH và hoàn thiện đường lối văn hóa, giáo dục thời kỳ Đổi mới.',
            keywords: ['Đại hội VIII', 'Đại hội lần thứ VIII', '6/1996', 'ra khỏi khủng hoảng', 'Hội nghị Trung ương 5 khóa VIII', 'đậm đà bản sắc dân tộc', 'quốc sách hàng đầu'],
            fallbackTopics: ['c3_d5', 'c3_d6']
        },
        {
            id: 'tl_2001_dh9',
            year: '4/2001',
            stage: 'chuong3',
            type: 'congress',
            title: 'Đại hội IX (4/2001) — Kinh tế thị trường định hướng XHCN',
            location: 'Hà Nội',
            summary: 'Đại hội mở đầu thế kỷ XXI; lần đầu xác định rõ mô hình kinh tế tổng quát của nước ta là nền kinh tế thị trường định hướng XHCN.',
            points: [
                'Bầu Nông Đức Mạnh làm Tổng Bí thư.',
                'Khẳng định mô hình kinh tế tổng quát trong thời kỳ quá độ là nền kinh tế thị trường định hướng XHCN.',
                'Xác định động lực chủ yếu để phát triển đất nước là đại đoàn kết toàn dân tộc trên nền tảng liên minh công – nông – trí thức.',
                'Chủ động hội nhập kinh tế quốc tế: "Việt Nam sẵn sàng là bạn, là đối tác tin cậy của các nước trong cộng đồng quốc tế".'
            ],
            significance: 'Bước phát triển đột phá về lý luận kinh tế thị trường và con đường đi lên CNXH ở Việt Nam.',
            keywords: ['Đại hội IX', 'Đại hội lần thứ IX', '4/2001', 'kinh tế thị trường định hướng', 'Nông Đức Mạnh', 'đối tác tin cậy'],
            fallbackTopics: ['c3_d5', 'c3_d6']
        },
        {
            id: 'tl_2006_dh10',
            year: '4/2006',
            stage: 'chuong3',
            type: 'congress',
            title: 'Đại hội X (4/2006) — Chủ đề Đại hội & Đảng viên làm kinh tế tư nhân',
            location: 'Hà Nội',
            summary: 'Lần đầu nêu chủ đề Đại hội, đẩy mạnh toàn diện công cuộc Đổi mới, mở rộng thành phần kinh tế và hội nhập WTO.',
            points: [
                'Chủ đề đầu tiên nhấn mạnh: "Nâng cao năng lực lãnh đạo và sức chiến đấu của Đảng, phát huy sức mạnh toàn dân tộc, đẩy mạnh toàn diện công cuộc đổi mới, sớm đưa nước ta ra khỏi tình trạng kém phát triển".',
                'Điểm mới nổi bật: Cho phép đảng viên làm kinh tế tư nhân (kể cả tư bản tư nhân) nhưng phải tuân thủ Điều lệ Đảng và pháp luật.',
                '11/2006 ký nghị định thư gia nhập WTO (chính thức là thành viên thứ 150 từ 11/1/2007).'
            ],
            significance: 'Tạo động lực giải phóng sức sản xuất và đưa Việt Nam hội nhập sâu rộng kinh tế toàn cầu.',
            keywords: ['Đại hội X', 'Đại hội lần thứ X', '4/2006', 'đảng viên làm kinh tế tư nhân', 'WTO', 'kém phát triển'],
            fallbackTopics: ['c3_d5', 'c3_d6']
        },
        {
            id: 'tl_2011_dh11',
            year: '1/2011',
            stage: 'chuong3',
            type: 'congress',
            title: 'Đại hội XI (1/2011) & Cương lĩnh (bổ sung, phát triển năm 2011)',
            location: 'Hà Nội',
            summary: 'Bổ sung, phát triển Cương lĩnh 1991 thành Cương lĩnh 2011 (8 đặc trưng, 8 phương hướng, 8 mối quan hệ lớn) và đề ra 3 đột phá chiến lược.',
            points: [
                'Bầu Nguyễn Phú Trọng làm Tổng Bí thư.',
                'Cương lĩnh 2011 xác định 8 đặc trưng của xã hội XHCN (bổ sung 2 đặc trưng: "Dân giàu, nước mạnh, dân chủ, công bằng, văn minh" và "Có Nhà nước pháp quyền XHCN...").',
                'Chiến lược KT-XH 2011–2020 xác định 3 đột phá chiến lược: hoàn thiện thể chế kinh tế thị trường định hướng XHCN; phát triển nhanh nguồn nhân lực chất lượng cao; xây dựng hệ thống kết cấu hạ tầng đồng bộ.',
                'HNTW 4 khóa XI (1/2012): Nghị quyết "Một số vấn đề cấp bách về xây dựng Đảng hiện nay".'
            ],
            significance: 'Văn kiện lý luận nền tảng định hướng toàn diện phát triển đất nước trong giai đoạn mới.',
            keywords: ['Đại hội XI', 'Đại hội lần thứ XI', 'Cương lĩnh 2011', 'Cương lĩnh bổ sung', '8 đặc trưng', '3 đột phá chiến lược', 'Nguyễn Phú Trọng'],
            fallbackTopics: ['c3_d5', 'c3_d6']
        },
        {
            id: 'tl_2016_dh12',
            year: '1/2016',
            stage: 'chuong3',
            type: 'congress',
            title: 'Đại hội XII (1/2016) — Đẩy mạnh toàn diện, đồng bộ Đổi mới',
            location: 'Hà Nội',
            summary: 'Nhấn mạnh xây dựng Đảng trong sạch, vững mạnh toàn diện cả về đạo đức và đẩy mạnh tái cơ cấu kinh tế, phát triển kinh tế tư nhân.',
            points: [
                'Chú trọng xây dựng, chỉnh đốn Đảng về 4 mặt: chính trị, tư tưởng, tổ chức và ĐẠO ĐỨC (lần đầu bổ sung thành tố "đạo đức" ngang hàng).',
                'HNTW 4 khóa XII (10/2016): Nhận diện 27 biểu hiện suy thoái tư tưởng chính trị, đạo đức, lối sống, "tự diễn biến", "tự chuyển hóa".',
                'HNTW 5 khóa XII (5/2017): Khẳng định phát triển kinh tế tư nhân trở thành MỘT ĐỘNG LỰC QUAN TRỌNG của nền kinh tế thị trường định hướng XHCN.'
            ],
            significance: 'Tạo bước chuyển mạnh mẽ trong công tác xây dựng, chỉnh đốn Đảng và phòng, chống tham nhũng.',
            keywords: ['Đại hội XII', 'Đại hội lần thứ XII', '1/2016', '27 biểu hiện', 'tự diễn biến', 'động lực quan trọng', 'đạo đức'],
            fallbackTopics: ['c3_d5', 'c3_d6']
        },
        {
            id: 'tl_2021_dh13',
            year: '1/2021',
            stage: 'chuong3',
            type: 'congress',
            title: 'Đại hội XIII (1/2021) — Tầm nhìn 2025 – 2030 – 2045',
            location: 'Hà Nội',
            summary: 'Đặt mục tiêu chiến lược phát triển đất nước phồn vinh, hạnh phúc với 3 dấu mốc 2025, 2030 và 2045.',
            points: [
                'Đánh giá 35 năm Đổi mới: "Đất nước ta chưa bao giờ có được cơ đồ, tiềm lực, vị thế và uy tín quốc tế như ngày nay".',
                'Mục tiêu 2025 (50 năm thống nhất): Nước đang phát triển có công nghiệp theo hướng hiện đại, vượt qua mức thu nhập trung bình thấp.',
                'Mục tiêu 2030 (100 năm thành lập Đảng): Nước đang phát triển có công nghiệp hiện đại, thu nhập trung bình cao.',
                'Mục tiêu 2045 (100 năm thành lập nước): Trở thành nước phát triển, thu nhập cao.'
            ],
            significance: 'Khơi dậy khát vọng phát triển đất nước phồn vinh, hạnh phúc, kết nối truyền thống lịch sử với tầm nhìn giữa thế kỷ XXI.',
            keywords: ['Đại hội XIII', 'Đại hội lần thứ XIII', '2021', '2030', '2045', 'khát vọng phát triển', 'cơ đồ'],
            fallbackTopics: ['c3_d5', 'c3_d6']
        }
    ],

    congresses: [
        {
            id: 'dh1', roman: 'I', year: '3/1935', location: 'Ma Cao (Trung Quốc)',
            leader: 'Lê Hồng Phong', stage: 'chuong1',
            headline: 'Khôi phục hệ thống tổ chức Đảng toàn Đông Dương',
            keyTakeaways: [
                'Củng cố, phát triển Đảng sau đợt khủng bố trắng 1931–1932.',
                'Đề ra 3 nhiệm vụ: phát triển Đảng, thu phục quần chúng, chống chiến tranh đế quốc.',
                'Hạn chế: chưa đặt nhiệm vụ giải phóng dân tộc lên hàng đầu.'
            ],
            examTag: 'Khôi phục tổ chức • Ma Cao • 3/1935',
            keywords: ['Đại hội I', 'Đại hội lần thứ nhất', 'Ma Cao', 'Lê Hồng Phong', '3/1935'],
            fallbackTopics: ['c1_d3', 'c1_d4']
        },
        {
            id: 'dh2', roman: 'II', year: '2/1951', location: 'Chiêm Hóa (Tuyên Quang)',
            leader: 'Chủ tịch Đảng Hồ Chí Minh • TBT Trường Chinh', stage: 'chuong2',
            headline: 'Đảng ra công khai (Đảng Lao động VN) & Chính cương 1951',
            keyTakeaways: [
                'Mỗi nước Đông Dương lập một Đảng riêng; Việt Nam đổi tên thành Đảng Lao động Việt Nam.',
                'Thông qua Chính cương của Đảng Lao động Việt Nam (bản Cương lĩnh thứ 3).',
                'Đại hội đưa kháng chiến chống Pháp tiến tới thắng lợi.'
            ],
            examTag: 'Đảng Lao động VN • Chính cương 1951 • Tuyên Quang',
            keywords: ['Đại hội II', 'Đại hội lần thứ II', '2/1951', 'Đảng Lao động Việt Nam', 'Chính cương'],
            fallbackTopics: ['c2_d5', 'c2_d6', 'c2_d7']
        },
        {
            id: 'dh3', roman: 'III', year: '9/1960', location: 'Hà Nội',
            leader: 'Chủ tịch Đảng Hồ Chí Minh • Bí thư thứ nhất Lê Duẩn', stage: 'chuong2',
            headline: 'Tiến hành đồng thời 2 chiến lược cách mạng ở 2 miền',
            keyTakeaways: [
                'Miền Bắc làm cách mạng XHCN — giữ vai trò quyết định nhất.',
                'Miền Nam làm cách mạng DTDCND — giữ vai trò quyết định trực tiếp.',
                'Thông qua Kế hoạch 5 năm lần thứ nhất (1961–1965).'
            ],
            examTag: '2 chiến lược • Bắc quyết định nhất, Nam trực tiếp',
            keywords: ['Đại hội III', 'Đại hội lần thứ III', '9/1960', 'quyết định nhất', 'quyết định trực tiếp'],
            fallbackTopics: ['c2_d8', 'c2_d9', 'c3_d1', 'c3_d2']
        },
        {
            id: 'dh4', roman: 'IV', year: '12/1976', location: 'Hà Nội',
            leader: 'Lê Duẩn', stage: 'chuong3',
            headline: 'Đổi tên Đảng Cộng sản Việt Nam & cả nước đi lên CNXH',
            keyTakeaways: [
                'Đổi tên thành Đảng Cộng sản Việt Nam; tổng kết kháng chiến chống Mỹ.',
                'Đường lối chung: chuyên chính vô sản, làm chủ tập thể, 3 cuộc cách mạng (KHKT là then chốt).',
                'Còn chủ quan, nóng vội trong cải tạo XHCN và phát triển công nghiệp nặng.'
            ],
            examTag: 'Đổi tên ĐCSVN • 3 cuộc cách mạng • 12/1976',
            keywords: ['Đại hội IV', 'Đại hội lần thứ IV', '12/1976', '3 cuộc cách mạng'],
            fallbackTopics: ['c3_d4', 'c3_d5']
        },
        {
            id: 'dh5', roman: 'V', year: '3/1982', location: 'Hà Nội',
            leader: 'Lê Duẩn (từ 7/1986: Trường Chinh)', stage: 'chuong3',
            headline: 'Chặng đường đầu tiên & Nông nghiệp là mặt trận hàng đầu',
            keyTakeaways: [
                'Xác định Việt Nam đang ở chặng đường đầu tiên của thời kỳ quá độ lên CNXH.',
                'Hai nhiệm vụ chiến lược: xây dựng CNXH và bảo vệ Tổ quốc XHCN.',
                'Coi nông nghiệp là mặt trận hàng đầu; tiền đề cho đột phá HNTW 8 (1985).'
            ],
            examTag: 'Chặng đường đầu tiên • Nông nghiệp hàng đầu',
            keywords: ['Đại hội V', 'Đại hội lần thứ V', '3/1982', 'chặng đường đầu tiên', 'nông nghiệp là mặt trận hàng đầu'],
            fallbackTopics: ['c3_d4', 'c3_d5']
        },
        {
            id: 'dh6', roman: 'VI', year: '12/1986', location: 'Hà Nội',
            leader: 'Nguyễn Văn Linh', stage: 'chuong3',
            headline: 'Khởi xướng công cuộc Đổi mới toàn diện đất nước',
            keyTakeaways: [
                'Nhìn thẳng vào sự thật; 4 bài học lớn (đầu tiên là "lấy dân làm gốc").',
                'Xóa bỏ cơ chế tập trung quan liêu bao cấp; phát triển kinh tế nhiều thành phần.',
                '3 chương trình kinh tế lớn: Lương thực – thực phẩm, Hàng tiêu dùng, Hàng xuất khẩu.'
            ],
            examTag: 'Khởi xướng Đổi mới • 3 chương trình KT • 12/1986',
            keywords: ['Đại hội VI', 'Đại hội lần thứ VI', '12/1986', 'Đổi mới', 'Nguyễn Văn Linh', '3 chương trình kinh tế'],
            fallbackTopics: ['c3_d4', 'c3_d5', 'c3_d6']
        },
        {
            id: 'dh7', roman: 'VII', year: '6/1991', location: 'Hà Nội',
            leader: 'Đỗ Mười', stage: 'chuong3',
            headline: 'Thông qua Cương lĩnh 1991 & khẳng định tư tưởng Hồ Chí Minh',
            keyTakeaways: [
                'Thông qua Cương lĩnh 1991 với 6 đặc trưng và 7 phương hướng cơ bản.',
                'Lần đầu khẳng định lấy chủ nghĩa Mác – Lênin và tư tưởng Hồ Chí Minh làm nền tảng tư tưởng.',
                'Chiến lược ổn định và phát triển KT-XH đến năm 2000.'
            ],
            examTag: 'Cương lĩnh 1991 (6 đặc trưng, 7 phương hướng)',
            keywords: ['Đại hội VII', 'Đại hội lần thứ VII', 'Cương lĩnh 1991', '6 đặc trưng', '7 phương hướng', 'Đỗ Mười'],
            fallbackTopics: ['c3_d4', 'c3_d5', 'c3_d6']
        },
        {
            id: 'dh8', roman: 'VIII', year: '6/1996', location: 'Hà Nội',
            leader: 'Đỗ Mười (từ 12/1997: Lê Khả Phiêu)', stage: 'chuong3',
            headline: 'Ra khỏi khủng hoảng KT-XH & Đẩy mạnh CNH, HĐH',
            keyTakeaways: [
                'Đánh giá nước ta đã ra khỏi khủng hoảng KT-XH, bước sang thời kỳ đẩy mạnh CNH, HĐH.',
                '6 quan điểm về CNH, HĐH; giáo dục – đào tạo & KHCN là quốc sách hàng đầu.',
                'HNTW 5 khóa VIII (1998): Nền văn hóa Việt Nam tiên tiến, đậm đà bản sắc dân tộc.'
            ],
            examTag: 'Ra khỏi khủng hoảng • Đẩy mạnh CNH, HĐH',
            keywords: ['Đại hội VIII', 'Đại hội lần thứ VIII', '6/1996', 'ra khỏi khủng hoảng', 'đậm đà bản sắc dân tộc'],
            fallbackTopics: ['c3_d5', 'c3_d6']
        },
        {
            id: 'dh9', roman: 'IX', year: '4/2001', location: 'Hà Nội',
            leader: 'Nông Đức Mạnh', stage: 'chuong3',
            headline: 'Xác lập mô hình Kinh tế thị trường định hướng XHCN',
            keyTakeaways: [
                'Khẳng định mô hình kinh tế tổng quát là kinh tế thị trường định hướng XHCN.',
                'Động lực chủ yếu phát triển đất nước là đại đoàn kết toàn dân tộc.',
                'Đối ngoại: sẵn sàng là bạn, là đối tác tin cậy của các nước.'
            ],
            examTag: 'Mô hình KTTT định hướng XHCN • 4/2001',
            keywords: ['Đại hội IX', 'Đại hội lần thứ IX', '4/2001', 'kinh tế thị trường định hướng', 'Nông Đức Mạnh'],
            fallbackTopics: ['c3_d5', 'c3_d6']
        },
        {
            id: 'dh10', roman: 'X', year: '4/2006', location: 'Hà Nội',
            leader: 'Nông Đức Mạnh', stage: 'chuong3',
            headline: 'Lần đầu nêu chủ đề Đại hội & Đảng viên làm kinh tế tư nhân',
            keyTakeaways: [
                'Nhấn mạnh nâng cao năng lực lãnh đạo, sức chiến đấu của Đảng; sớm ra khỏi tình trạng kém phát triển.',
                'Cho phép đảng viên làm kinh tế tư nhân theo quy định của Đảng và pháp luật.',
                'Đẩy mạnh hội nhập kinh tế quốc tế, gia nhập WTO.'
            ],
            examTag: 'Đảng viên làm KT tư nhân • Gia nhập WTO',
            keywords: ['Đại hội X', 'Đại hội lần thứ X', '4/2006', 'đảng viên làm kinh tế tư nhân', 'WTO'],
            fallbackTopics: ['c3_d5', 'c3_d6']
        },
        {
            id: 'dh11', roman: 'XI', year: '1/2011', location: 'Hà Nội',
            leader: 'Nguyễn Phú Trọng', stage: 'chuong3',
            headline: 'Thông qua Cương lĩnh 2011 & 3 đột phá chiến lược',
            keyTakeaways: [
                'Cương lĩnh bổ sung, phát triển năm 2011: 8 đặc trưng, 8 phương hướng, 8 mối quan hệ lớn.',
                'Chiến lược 2011–2020 đề ra 3 đột phá: thể chế, nguồn nhân lực chất lượng cao, kết cấu hạ tầng.',
                'HNTW 4 khóa XI (2012): Một số vấn đề cấp bách về xây dựng Đảng hiện nay.'
            ],
            examTag: 'Cương lĩnh 2011 (8-8-8) • 3 đột phá chiến lược',
            keywords: ['Đại hội XI', 'Đại hội lần thứ XI', 'Cương lĩnh 2011', '8 đặc trưng', '3 đột phá chiến lược'],
            fallbackTopics: ['c3_d5', 'c3_d6']
        },
        {
            id: 'dh12', roman: 'XII', year: '1/2016', location: 'Hà Nội',
            leader: 'Nguyễn Phú Trọng', stage: 'chuong3',
            headline: 'Đổi mới đồng bộ, xây dựng Đảng về đạo đức & KT tư nhân',
            keyTakeaways: [
                'Bổ sung thành tố "đạo đức" trong xây dựng Đảng (chính trị, tư tưởng, tổ chức, đạo đức).',
                'HNTW 4 khóa XII (10/2016): Ngăn chặn 27 biểu hiện suy thoái, "tự diễn biến", "tự chuyển hóa".',
                'HNTW 5 khóa XII (5/2017): Kinh tế tư nhân là một động lực quan trọng của nền kinh tế.'
            ],
            examTag: 'Xây dựng Đảng về đạo đức • 27 biểu hiện • KT tư nhân',
            keywords: ['Đại hội XII', 'Đại hội lần thứ XII', '1/2016', '27 biểu hiện', 'động lực quan trọng'],
            fallbackTopics: ['c3_d5', 'c3_d6']
        },
        {
            id: 'dh13', roman: 'XIII', year: '1/2021', location: 'Hà Nội',
            leader: 'Nguyễn Phú Trọng', stage: 'chuong3',
            headline: 'Khát vọng phát triển đất nước — Tầm nhìn 2025, 2030, 2045',
            keyTakeaways: [
                '2025: Công nghiệp theo hướng hiện đại, vượt mức thu nhập trung bình thấp.',
                '2030: Nước đang phát triển có công nghiệp hiện đại, thu nhập trung bình cao.',
                '2045: Nước phát triển, thu nhập cao; bảo đảm quốc phòng – an ninh và đối ngoại toàn diện.'
            ],
            examTag: 'Tầm nhìn 2025 – 2030 – 2045 • Khát vọng phát triển',
            keywords: ['Đại hội XIII', 'Đại hội lần thứ XIII', '2021', '2030', '2045', 'khát vọng phát triển'],
            fallbackTopics: ['c3_d5', 'c3_d6']
        }
    ],

    comparisons: [
        {
            id: 'cmp_cuong_linh',
            title: 'Đối chiếu 4 bản Cương lĩnh của Đảng Cộng sản Việt Nam',
            subtitle: 'Chống nhầm lẫn giữa Cương lĩnh 2/1930, Luận cương 10/1930, Chính cương 2/1951 và Cương lĩnh 1991/2011.',
            columns: ['Tiêu chí', 'Cương lĩnh đầu tiên (2/1930)', 'Luận cương (10/1930)', 'Chính cương (2/1951)', 'Cương lĩnh 1991 & 2011'],
            rows: [
                ['Người soạn / Đại hội', 'Nguyễn Ái Quốc (HN Thành lập Đảng)', 'Trần Phú (HNTW 1)', 'Đại hội II (Đảng Lao động VN)', 'Đại hội VII (1991) & Đại hội XI (2011)'],
                ['Phạm vi', 'Việt Nam', 'Đông Dương', 'Việt Nam', 'Việt Nam (thời kỳ quá độ lên CNXH)'],
                ['Nhiệm vụ hàng đầu', 'Đặt giải phóng dân tộc lên trên hết', 'Nặng về giai cấp & thổ địa (chưa đặt dân tộc lên trên hết)', 'Đánh đuổi đế quốc xâm lược, giành độc lập hoàn toàn', 'Xây dựng & bảo vệ Tổ quốc XHCN, đẩy mạnh Đổi mới'],
                ['Lực lượng cách mạng', 'Đại đoàn kết rộng rãi (công-nông gốc, tranh thủ tiểu tư sản, tư sản dân tộc, trung tiểu địa chủ)', 'Chỉ nhấn mạnh công nhân và nông dân', 'Nhân dân rộng rãi (công – nông – lao động trí óc là nền tảng)', 'Đại đoàn kết toàn dân tộc do Đảng lãnh đạo'],
                ['Điểm thi hay hỏi', 'Đúng đắn, sáng tạo, gắn độc lập dân tộc với CNXH', 'Hạn chế tả khuynh về dân tộc & liên minh giai cấp', '3 tính chất xã hội VN; Đảng ra công khai', '1991: 6 đặc trưng, 7 phương hướng • 2011: 8 đặc trưng, 8 phương hướng, 8 mối quan hệ']
            ]
        },
        {
            id: 'cmp_chuyen_huong',
            title: '3 Hội nghị Trung ương chuyển hướng chiến lược (1939–1941)',
            subtitle: 'Phân biệt vai trò từng Hội nghị TW 6, TW 7 và TW 8 trước Cách mạng Tháng Tám.',
            columns: ['Tiêu chí', 'HNTW 6 (11/1939)', 'HNTW 7 (11/1940)', 'HNTW 8 (5/1941)'],
            rows: [
                ['Địa điểm & Chủ trì', 'Bà Điểm (Gia Định) • Nguyễn Văn Cừ', 'Đình Bảng (Bắc Ninh) • Trường Chinh (Quyền TBT)', 'Pác Bó (Cao Bằng) • Nguyễn Ái Quốc'],
                ['Vị trí chuyển hướng', 'Mở đầu chuyển hướng chiến lược', 'Tiếp tục khẳng định chuyển hướng', 'Hoàn chỉnh tuyệt đối chủ trương chuyển hướng'],
                ['Kẻ thù xác định', 'Đế quốc Pháp và tay sai', 'Đế quốc phát xít Pháp – Nhật', 'Đế quốc phát xít Pháp – Nhật'],
                ['Mặt trận thành lập', 'Mặt trận Thống nhất dân tộc phản đế Đông Dương', 'Giữ Mặt trận phản đế Đông Dương', 'Mặt trận Việt Minh (19/5/1941) — giải quyết riêng từng nước'],
                ['Điểm thi hay hỏi', 'Đặt giải phóng dân tộc lên hàng đầu, tạm gác cách mạng ruộng đất', 'Duy trì du kích Bắc Sơn, hoãn KN Nam Kỳ', 'Khởi nghĩa từng phần → Tổng khởi nghĩa; lập VNDCCH']
            ]
        },
        {
            id: 'cmp_chong_my',
            title: 'Các Hội nghị & Nghị quyết bước ngoặt kháng chiến chống Mỹ',
            subtitle: 'Nắm chắc mốc năm và quyết sách chiến lược từ 1959 đến 1975.',
            columns: ['Hội nghị / Văn kiện', 'Thời gian', 'Bối cảnh', 'Quyết sách cốt lõi hay ra thi'],
            rows: [
                ['Hội nghị Trung ương 15 (khóa II)', '1/1959', 'Mỹ – Diệm ban hành Luật 10/59, đàn áp khốc liệt', 'Mở đường khởi nghĩa vũ trang; kết hợp chính trị + vũ trang → phong trào Đồng khởi (1959–1960)'],
                ['Đại hội III của Đảng', '9/1960', 'Miền Bắc hoàn thành cải tạo, miền Nam sau Đồng khởi', 'Hai chiến lược ở hai miền: miền Bắc XHCN (quyết định nhất), miền Nam DTDCND (quyết định trực tiếp)'],
                ['Hội nghị Trung ương 11 & 12 (khóa III)', '3 & 12/1965', 'Mỹ ồ ạt đưa quân vào miền Nam (Chiến tranh cục bộ) và ném bom miền Bắc', 'Phát động chống Mỹ cứu nước trên cả nước; đánh lâu dài, dựa vào sức mình, giữ thế tiến công'],
                ['Hội nghị Trung ương 21 (khóa III)', '7/1973', 'Sau Hiệp định Pari (27/1/1973), Mỹ rút quân nhưng Sài Gòn phá hoại hiệp định', 'Khẳng định con đường cách mạng miền Nam vẫn là bạo lực cách mạng, nắm vững thời cơ tiến công']
            ]
        },
        {
            id: 'cmp_doi_moi',
            title: 'Các mốc Đổi mới kinh tế & Nghị quyết chuyên đề trọng tâm',
            subtitle: 'Ghi nhớ nhanh các Nghị quyết kinh điển từ 1979 đến thời kỳ đẩy mạnh Đổi mới.',
            columns: ['Văn kiện / Nghị quyết', 'Thời gian', 'Lĩnh vực', 'Từ khóa ghi nhớ nhanh'],
            rows: [
                ['HNTW 6 (khóa IV)', '8/1979', 'Kinh tế', 'Bước đột phá đầu tiên — chủ trương "làm cho sản xuất bung ra"'],
                ['Chỉ thị 100-CT/TW ("Khoán 100")', '1/1981', 'Nông nghiệp', 'Khoán sản phẩm đến nhóm và người lao động trong HTX'],
                ['HNTW 8 (khóa V)', '6/1985', 'Kinh tế', 'Bước đột phá thứ hai — xóa cơ chế bao cấp, khâu đột phá giá – lương – tiền'],
                ['Nghị quyết 10-NQ/TW ("Khoán 10")', '4/1988', 'Nông nghiệp', 'Giao quyền sử dụng đất ổn định lâu dài cho hộ nông dân → xuất khẩu gạo (1989)'],
                ['Nghị quyết TW 5 (khóa VIII)', '7/1998', 'Văn hóa', 'Xây dựng nền văn hóa tiên tiến, đậm đà bản sắc dân tộc — nền tảng tinh thần của xã hội'],
                ['Nghị quyết TW 4 (khóa XI & XII)', '2012 & 2016', 'Xây dựng Đảng', 'Chỉnh đốn Đảng; nhận diện 27 biểu hiện suy thoái, "tự diễn biến", "tự chuyển hóa"'],
                ['Nghị quyết TW 5 (khóa XII)', '5/2017', 'Kinh tế tư nhân', 'Phát triển kinh tế tư nhân trở thành một động lực quan trọng của nền kinh tế']
            ]
        }
    ]
};
