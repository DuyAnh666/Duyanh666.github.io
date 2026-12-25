window.COURSE = {
    title: 'Triết học Mác - Lênin',
    unit: 'đề ôn tập',
    banner: {
        desc: 'Hệ thống 677 câu hỏi trắc nghiệm bao quát đầy đủ 3 chương, chia thành 25 đề ôn tập theo chuyên đề và đề thi thử kết thúc học phần chuẩn 40 câu trong 50 phút.'
    },
    exam: {
        title: 'Đề thi thử tổng hợp Triết học Mác - Lênin',
        total: 40,
        minutes: 50,
        by: 'chapter',
        matrix: { chuong1: 12, chuong2: 16, chuong3: 12 },
        note: 'trắc nghiệm ngẫu nhiên bao quát đầy đủ 3 chương (40 câu / 50 phút)'
    },
    filters: [
        {
            id: 'chapter',
            label: 'Chương',
            target: 'topic',
            field: 'chapter',
            all: 'Tất cả 3 chương (25 đề)',
            options: [
                { value: 'chuong1', label: 'Chương 1: Khái luận về Triết học và Triết học Mác - Lênin (8 đề)' },
                { value: 'chuong2', label: 'Chương 2: Chủ nghĩa duy vật biện chứng (10 đề)' },
                { value: 'chuong3', label: 'Chương 3: Chủ nghĩa duy vật lịch sử (7 đề)' }
            ]
        }
    ],
    topics: [
        {
            id: 'c1_d1',
            chapter: 'chuong1',
            title: 'Chương 1 - Đề 1: Nguồn gốc, đối tượng và thế giới quan triết học',
            desc: 'Sự ra đời của triết học, đối tượng nghiên cứu qua các thời kỳ lịch sử và hạt nhân lý luận của thế giới quan.'
        },
        {
            id: 'c1_d2',
            chapter: 'chuong1',
            title: 'Chương 1 - Đề 2: Vấn đề cơ bản của triết học và hai phương pháp tư duy',
            desc: 'Hai mặt của vấn đề cơ bản triết học, nhất nguyên - nhị nguyên luận và sự đối lập giữa biện chứng với siêu hình.'
        },
        {
            id: 'c1_d3',
            chapter: 'chuong1',
            title: 'Chương 1 - Đề 3: Điều kiện ra đời và các tác phẩm kinh điển của Triết học Mác',
            desc: 'Bối cảnh lịch sử, bước chuyển lập trường của C. Mác - Ph. Ăngghen và giá trị các tác phẩm kinh điển như Bộ Tư bản.'
        },
        {
            id: 'c1_d4',
            chapter: 'chuong1',
            title: 'Chương 1 - Đề 4: V.I. Lênin bảo vệ và phát triển Triết học Mác',
            desc: 'Những đóng góp lý luận của V.I. Lênin trong giai đoạn chủ nghĩa đế quốc và cuộc đấu tranh chống chủ nghĩa duy tâm.'
        },
        {
            id: 'c1_d5',
            chapter: 'chuong1',
            title: 'Chương 1 - Đề 5: Chức năng phương pháp luận và vai trò thời đại của Triết học Mác - Lênin',
            desc: 'Quan hệ giữa triết học với các khoa học cụ thể, bản chất phương pháp luận và vai trò trong bối cảnh toàn cầu hóa.'
        },
        {
            id: 'c1_d6',
            chapter: 'chuong1',
            title: 'Chương 1 - Đề 6: Triết học phương Đông - phương Tây và lập trường thế giới quan',
            desc: 'Quan niệm triết học ở Ấn Độ, Trung Hoa, Hy Lạp cổ đại, triết học tự nhiên và cơ sở của thế giới quan khoa học.'
        },
        {
            id: 'c1_d7',
            chapter: 'chuong1',
            title: 'Chương 1 - Đề 7: Chủ nghĩa duy vật, duy tâm và phép biện chứng cổ điển Đức',
            desc: 'Các hình thức lịch sử của chủ nghĩa duy vật, duy tâm, thuyết khả tri - bất khả tri và đóng góp của triết học Hegel.'
        },
        {
            id: 'c1_d8',
            chapter: 'chuong1',
            title: 'Chương 1 - Đề 8: Tiền đề khoa học tự nhiên, xã hội và bước ngoặt cách mạng',
            desc: 'Ba phát minh lớn của khoa học tự nhiên, kế thừa chọn lọc tư tưởng nhân loại và biện chứng khách quan - chủ quan.'
        },
        {
            id: 'c2_d1',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 1: Phạm trù vật chất và cuộc cách mạng trong vật lý học',
            desc: 'Các quan niệm trước Mác về vật chất, cuộc khủng hoảng vật lý học cuối thế kỷ XIX và thực tại khách quan.'
        },
        {
            id: 'c2_d2',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 2: Vận động, không gian, thời gian và tính thống nhất thế giới',
            desc: 'Phương thức và hình thức tồn tại của vật chất, mối quan hệ giữa vận động - đứng im và tính thống nhất vật chất.'
        },
        {
            id: 'c2_d3',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 3: Nguồn gốc, bản chất và kết cấu của ý thức',
            desc: 'Bộ óc người, phản ánh năng động sáng tạo, kết cấu ý thức - tiềm thức - vô thức và vai trò nhân tố chủ quan.'
        },
        {
            id: 'c2_d4',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 4: Quan hệ vật chất - ý thức và nguyên lý về sự phát triển',
            desc: 'Nguyên tắc xuất phát từ thực tế khách quan, đối tượng phép biện chứng và quan điểm phát triển trong thực tiễn.'
        },
        {
            id: 'c2_d5',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 5: Sáu cặp phạm trù cơ bản của phép biện chứng duy vật',
            desc: 'Cái riêng - cái chung, nguyên nhân - kết quả, tất nhiên - ngẫu nhiên, nội dung - hình thức, bản chất - hiện tượng, khả năng - hiện thực.'
        },
        {
            id: 'c2_d6',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 6: Ba quy luật cơ bản của phép biện chứng và vai trò thực tiễn',
            desc: 'Quy luật lượng - chất, quy luật thống nhất và đấu tranh các mặt đối lập, quy luật phủ định của phủ định.'
        },
        {
            id: 'c2_d7',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 7: Lý luận nhận thức, các giai đoạn nhận thức và chân lý',
            desc: 'Chủ thể - khách thể nhận thức, trực quan sinh động đến tư duy trừu tượng, tiêu chuẩn thực tiễn và các tính chất của chân lý.'
        },
        {
            id: 'c2_d8',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 8: Định nghĩa vật chất của Lênin và nguyên tắc tôn trọng khách quan',
            desc: 'Phương pháp định nghĩa đặc biệt của V.I. Lênin, ý nghĩa khoa học và vận dụng mối quan hệ vật chất - ý thức.'
        },
        {
            id: 'c2_d9',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 9: Lịch sử quan niệm vật chất và năm hình thức vận động cơ bản',
            desc: 'Đặc điểm quan niệm vật chất thời cổ đại - cận đại, phân loại năm hình thức vận động của Ph. Ăngghen và nguồn gốc ý thức.'
        },
        {
            id: 'c2_d10',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 10: Nguồn gốc xã hội của ý thức và hai nguyên lý phép biện chứng',
            desc: 'Vai trò quyết định của lao động và ngôn ngữ, nguyên lý mối liên hệ phổ biến và quan điểm toàn diện, lịch sử - cụ thể.'
        },
        {
            id: 'c3_d1',
            chapter: 'chuong3',
            title: 'Chương 3 - Đề 1: Sản xuất vật chất và cơ sở hạ tầng - kiến trúc thượng tầng',
            desc: 'Vai trò nền tảng của sản xuất vật chất, kết cấu cơ sở hạ tầng - kiến trúc thượng tầng và hình thái kinh tế - xã hội.'
        },
        {
            id: 'c3_d2',
            chapter: 'chuong3',
            title: 'Chương 3 - Đề 2: Quy luật lực lượng sản xuất và quan hệ sản xuất',
            desc: 'Cấu trúc lực lượng sản xuất, quan hệ sản xuất và quy luật cơ bản chi phối sự vận động, phát triển của xã hội.'
        },
        {
            id: 'c3_d3',
            chapter: 'chuong3',
            title: 'Chương 3 - Đề 3: Giai cấp, đấu tranh giai cấp và thời kỳ quá độ ở Việt Nam',
            desc: 'Định nghĩa giai cấp của V.I. Lênin, các hình thức đấu tranh giai cấp và đặc điểm đấu tranh giai cấp ở Việt Nam hiện nay.'
        },
        {
            id: 'c3_d4',
            chapter: 'chuong3',
            title: 'Chương 3 - Đề 4: Các hình thức cộng đồng người và vấn đề dân tộc',
            desc: 'Tiến trình thị tộc - bộ lạc - bộ tộc - dân tộc, đặc trưng dân tộc Việt Nam và quan hệ giai cấp - dân tộc - nhân loại.'
        },
        {
            id: 'c3_d5',
            chapter: 'chuong3',
            title: 'Chương 3 - Đề 5: Nhà nước, cách mạng xã hội và cải cách xã hội',
            desc: 'Bản chất, chức năng của nhà nước, điều kiện khách quan - chủ quan và phương pháp tiến hành cách mạng xã hội.'
        },
        {
            id: 'c3_d6',
            chapter: 'chuong3',
            title: 'Chương 3 - Đề 6: Ý thức xã hội, tồn tại xã hội và hiện tượng tha hóa lao động',
            desc: 'Mối quan hệ biện chứng giữa tồn tại xã hội với ý thức xã hội, tính độc lập tương đối và nguyên nhân tha hóa lao động.'
        },
        {
            id: 'c3_d7',
            chapter: 'chuong3',
            title: 'Chương 3 - Đề 7: Bản chất con người, quần chúng nhân dân và xây dựng con người Việt Nam',
            desc: 'Vai trò sáng tạo lịch sử của quần chúng nhân dân, quan hệ cá nhân - xã hội và định hướng phát triển con người Việt Nam.'
        }
    ]
};
