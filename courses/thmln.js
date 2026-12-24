window.COURSE = {
    title: 'Triết học Mác - Lênin',
    unit: 'đề ôn tập',
    banner: {
        desc: 'Hệ thống 677 câu hỏi trắc nghiệm bao quát đầy đủ 3 chương, chia thành 25 đề ôn tập theo từng chương và đề thi thử kết thúc học phần chuẩn 40 câu trong 50 phút.'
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
            title: 'Chương 1 - Đề 1: Khái lược về Triết học và nguồn gốc ra đời',
            desc: 'Khái niệm triết học, nguồn gốc nhận thức - xã hội và vai trò của triết học trong đời sống xã hội.'
        },
        {
            id: 'c1_d2',
            chapter: 'chuong1',
            title: 'Chương 1 - Đề 2: Vấn đề cơ bản của Triết học, duy vật và duy tâm',
            desc: 'Hai mặt của vấn đề cơ bản triết học, các trường phái chủ nghĩa duy vật, duy tâm và phương pháp biện chứng - siêu hình.'
        },
        {
            id: 'c1_d3',
            chapter: 'chuong1',
            title: 'Chương 1 - Đề 3: Sự ra đời và phát triển của Triết học Mác',
            desc: 'Điều kiện kinh tế - xã hội, nguồn gốc lý luận, tiền đề khoa học tự nhiên và bước ngoặt cách mạng của Triết học Mác.'
        },
        {
            id: 'c1_d4',
            chapter: 'chuong1',
            title: 'Chương 1 - Đề 4: Giai đoạn V.I. Lênin phát triển Triết học Mác',
            desc: 'Bối cảnh lịch sử cuối thế kỷ XIX đầu thế kỷ XX và đóng góp của V.I. Lênin trong việc bảo vệ, phát triển Triết học Mác.'
        },
        {
            id: 'c1_d5',
            chapter: 'chuong1',
            title: 'Chương 1 - Đề 5: Đối tượng, chức năng và vai trò của Triết học Mác - Lênin',
            desc: 'Mối quan hệ giữa Triết học Mác - Lênin với các khoa học cụ thể và chức năng thế giới quan, phương pháp luận.'
        },
        {
            id: 'c1_d6',
            chapter: 'chuong1',
            title: 'Chương 1 - Đề 6: Ôn tập tổng hợp Chương 1 (Phần 1)',
            desc: 'Hệ thống câu hỏi tổng hợp về lịch sử khái niệm triết học phương Đông - phương Tây và vấn đề cơ bản của triết học.'
        },
        {
            id: 'c1_d7',
            chapter: 'chuong1',
            title: 'Chương 1 - Đề 7: Ôn tập tổng hợp Chương 1 (Phần 2)',
            desc: 'Hệ thống câu hỏi chuyên sâu về các hình thức chủ nghĩa duy vật, duy tâm, thuyết khả tri và bất khả tri.'
        },
        {
            id: 'c1_d8',
            chapter: 'chuong1',
            title: 'Chương 1 - Đề 8: Ôn tập tổng hợp Chương 1 (Phần 3)',
            desc: 'Hệ thống câu hỏi về tiền đề lý luận, thực tiễn và giá trị thời đại của Triết học Mác - Lênin.'
        },
        {
            id: 'c2_d1',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 1: Vật chất và các quan niệm về vật chất',
            desc: 'Quan niệm của chủ nghĩa duy vật cổ đại, cận đại, cuộc cách mạng vật lý và định nghĩa vật chất của V.I. Lênin.'
        },
        {
            id: 'c2_d2',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 2: Vận động, không gian, thời gian và tính thống nhất vật chất',
            desc: 'Phương thức tồn tại của vật chất, các hình thức vận động cơ bản, đứng im và tính thống nhất vật chất của thế giới.'
        },
        {
            id: 'c2_d3',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 3: Nguồn gốc, bản chất và kết cấu của ý thức',
            desc: 'Nguồn gốc tự nhiên - xã hội, bản chất phản ánh năng động sáng tạo và các yếu tố cấu thành ý thức.'
        },
        {
            id: 'c2_d4',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 4: Mối quan hệ vật chất - ý thức và ý nghĩa phương pháp luận',
            desc: 'Vai trò quyết định của vật chất, tính độc lập tương đối của ý thức và nguyên tắc tôn trọng khách quan.'
        },
        {
            id: 'c2_d5',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 5: Hai nguyên lý và các cặp phạm trù cơ bản',
            desc: 'Nguyên lý mối liên hệ phổ biến, nguyên lý phát triển và 6 cặp phạm trù cơ bản của phép biện chứng duy vật.'
        },
        {
            id: 'c2_d6',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 6: Các quy luật cơ bản của phép biện chứng duy vật',
            desc: 'Quy luật lượng - chất, quy luật mâu thuẫn và quy luật phủ định của phủ định.'
        },
        {
            id: 'c2_d7',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 7: Lý luận nhận thức duy vật biện chứng',
            desc: 'Thực tiễn và vai trò của thực tiễn đối với nhận thức, các giai đoạn của quá trình nhận thức và chân lý.'
        },
        {
            id: 'c2_d8',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 8: Ôn tập tổng hợp Chương 2 (Phần 1)',
            desc: 'Bộ câu hỏi tổng hợp chuyên sâu về phạm trù vật chất, định nghĩa của Lênin và phương thức tồn tại của vật chất.'
        },
        {
            id: 'c2_d9',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 9: Ôn tập tổng hợp Chương 2 (Phần 2)',
            desc: 'Bộ câu hỏi tổng hợp về lịch sử quan niệm vật chất, vận động, không gian - thời gian và mối quan hệ biện chứng.'
        },
        {
            id: 'c2_d10',
            chapter: 'chuong2',
            title: 'Chương 2 - Đề 10: Ôn tập tổng hợp Chương 2 (Phần 3)',
            desc: 'Bộ câu hỏi tổng hợp về nguồn gốc xã hội của ý thức, lao động, ngôn ngữ và phép biện chứng duy vật.'
        },
        {
            id: 'c3_d1',
            chapter: 'chuong3',
            title: 'Chương 3 - Đề 1: Sản xuất vật chất và hình thái kinh tế - xã hội',
            desc: 'Vai trò của sản xuất vật chất, biện chứng giữa cơ sở hạ tầng và kiến trúc thượng tầng, tiến trình lịch sử - tự nhiên.'
        },
        {
            id: 'c3_d2',
            chapter: 'chuong3',
            title: 'Chương 3 - Đề 2: Lực lượng sản xuất và quan hệ sản xuất',
            desc: 'Kết cấu lực lượng sản xuất, quan hệ sản xuất và quy luật quan hệ sản xuất phù hợp với trình độ phát triển LLSX.'
        },
        {
            id: 'c3_d3',
            chapter: 'chuong3',
            title: 'Chương 3 - Đề 3: Giai cấp và đấu tranh giai cấp',
            desc: 'Định nghĩa giai cấp của V.I. Lênin, nguồn gốc hình thành và vai trò động lực của đấu tranh giai cấp.'
        },
        {
            id: 'c3_d4',
            chapter: 'chuong3',
            title: 'Chương 3 - Đề 4: Dân tộc và các hình thức cộng đồng người',
            desc: 'Thị tộc, bộ lạc, bộ tộc, dân tộc và mối quan hệ biện chứng giữa giai cấp - dân tộc - nhân loại.'
        },
        {
            id: 'c3_d5',
            chapter: 'chuong3',
            title: 'Chương 3 - Đề 5: Nhà nước và cách mạng xã hội',
            desc: 'Nguồn gốc, bản chất, chức năng của nhà nước và nguồn gốc, bản chất, phương pháp của cách mạng xã hội.'
        },
        {
            id: 'c3_d6',
            chapter: 'chuong3',
            title: 'Chương 3 - Đề 6: Ý thức xã hội và tồn tại xã hội',
            desc: 'Kết cấu tồn tại xã hội, ý thức xã hội, các hình thái ý thức xã hội và tính độc lập tương đối của ý thức xã hội.'
        },
        {
            id: 'c3_d7',
            chapter: 'chuong3',
            title: 'Chương 3 - Đề 7: Triết học về con người, cá nhân và quần chúng nhân dân',
            desc: 'Bản chất con người, hiện tượng tha hóa, vai trò sáng tạo lịch sử của quần chúng nhân dân và lãnh tụ.'
        }
    ]
};
