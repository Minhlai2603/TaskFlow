import { redirect } from "next/navigation";

export default function Home() {
  // Redirect thẳng ứng dụng vào trang nhiệm vụ chính.
  // Middleware sẽ tự động kiểm tra xem user này đã login chưa:
  // - Nếu login rồi thì sẽ vào được /my-tasks
  // - Nếu chưa login thì middleware tự đẩy sang /login
  redirect("/app/my-tasks");
}
