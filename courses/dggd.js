window.COURSE = {
    title: 'Đánh giá trong giáo dục',
    subtitle: 'Hệ thống trắc nghiệm ôn tập theo 5 chủ đề, 30 bài tình huống Đúng/Sai và đề thi thử kết thúc học phần',
    unit: 'chủ đề',
    banner: {
        desc: 'Mô phỏng kỳ thi kết thúc học phần Đánh giá trong giáo dục với 35 câu trắc nghiệm 4 lựa chọn phân bổ theo 5 chủ đề kết hợp ngẫu nhiên 1 bài tình huống (5 nhận định Đúng/Sai), tổng 40 ý chấm điểm trong 50 phút, tự động chấm theo thang điểm 10.'
    },
    exam: {
        title: 'Đề thi thử tổng hợp Đánh giá trong giáo dục',
        total: 40,
        minutes: 50,
        by: 'category',
        matrix: { chude1: 8, chude2: 4, chude3: 8, chude4: 12, chude5: 3 },
        appendMatrix: { tinh_huong: 1 },
        note: 'gồm 35 câu trắc nghiệm theo 5 chủ đề và 1 bài tình huống ngẫu nhiên (5 ý Đúng/Sai) — tổng 40 ý chấm điểm'
    },
    topics: [
        {
            id: 'chude1',
            title: 'Chủ đề 1: Những vấn đề chung về đánh giá giáo dục',
            desc: 'Khái niệm đo lường, kiểm tra, đánh giá; các chức năng, nguyên tắc và loại hình đánh giá trong giáo dục.'
        },
        {
            id: 'chude2',
            title: 'Chủ đề 2: Đổi mới kiểm tra, đánh giá theo định hướng năng lực',
            desc: 'Triết lý đánh giá vì học tập, đánh giá là học tập và định hướng đổi mới kiểm tra đánh giá theo Chương trình GDPT 2018.'
        },
        {
            id: 'chude3',
            title: 'Chủ đề 3: Các hình thức đánh giá trong giáo dục (thường xuyên, định kì, TT27, TT22)',
            desc: 'Quy trình, yêu cầu tổ chức đánh giá thường xuyên, đánh giá định kì và quy định tại Thông tư 27, Thông tư 22.'
        },
        {
            id: 'chude4',
            title: 'Chủ đề 4: Phương pháp đánh giá và xây dựng công cụ đánh giá',
            desc: 'Phương pháp quan sát, vấn đáp, kiểm tra viết, hồ sơ học tập và kỹ thuật thiết kế câu hỏi, bảng kiểm, rubric.'
        },
        {
            id: 'chude5',
            title: 'Chủ đề 5: Xây dựng kế hoạch kiểm tra, đánh giá phát triển phẩm chất, năng lực',
            desc: 'Quy trình lập kế hoạch kiểm tra đánh giá gắn với yêu cầu cần đạt, phân bổ minh chứng và phản hồi cá nhân hóa.'
        },
        {
            id: 'tinh_huong',
            title: 'Chủ đề 6: 30 Bài tập Tình huống Đúng / Sai',
            desc: '30 tình huống sư phạm thực tế (~2/3 trang A4/bài) về kiểm tra đánh giá theo CT GDPT 2018, Thông tư 22 và Thông tư 27; mỗi bài gồm 5 nhận định Đúng / Sai kèm giải thích chi tiết.'
        }
    ]
};

