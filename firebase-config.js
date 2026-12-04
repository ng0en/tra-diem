// ====== THẦY CHỈ CẦN SỬA FILE NÀY ======
// 1) Dán cấu hình Firebase (Project settings → General → Your apps → Web app → firebaseConfig)
export const firebaseConfig = {
  apiKey: "AIzaSyAf_LT-6EYBJgmfoIMdQ1aodQaXZVJUqQM",
  authDomain: "tra-9bc56.firebaseapp.com",
  projectId: "tra-9bc56",
  storageBucket: "tra-9bc56.firebasestorage.app",
  messagingSenderId: "729089172579",
  appId: "1:729089172579:web:4c5ae339e86b146fef0456"
};

// 2) Email Google của thầy – chỉ tài khoản này được vào trang giáo viên
export const TEACHER_EMAIL = "bn.nguyenbinhnguyen@gmail.com";

// 3) Tiêu đề hiển thị trên trang (thông tin từng lớp lấy từ dữ liệu đã tải lên)
export const SITE = {
  title: "Tra điểm",
  sub: "Các lớp của GV Nguyễn Bình Nguyên"
};
