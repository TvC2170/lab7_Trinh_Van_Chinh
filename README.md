# Lab 7 — Jenkins, Nexus, SonarQube CI

**Sinh viên:** Trịnh Văn Chinh · **MSSV:** dtc235180026

Repo có Docker Compose stack Jenkins + Nexus + SonarQube, ứng dụng Java/Maven Calculator (6 JUnit tests), Jenkinsfile 6 stage từ checkout tới publish Nexus và GitHub Actions tạo minh chứng thật trên runner Linux.

## Chạy local (nếu máy có Docker)

1. Sao chép `.env.example` thành `.env`, đổi `JENKINS_ADMIN_PASSWORD` và điền `NEXUS_PASSWORD` sau khi Nexus khởi tạo; tạo `SONAR_TOKEN` trong SonarQube.
2. Chạy `docker compose up -d --build`, chờ Jenkins `localhost:8080`, Nexus `localhost:8081`, SonarQube `localhost:9000` lên.
3. Trong Jenkins, job Pipeline from SCM trỏ về repo, Script Path `Jenkinsfile`; các credential cần ID `sonarqube-token` và `nexus-credentials` (Compose tự tạo từ `.env` khi khởi động lần đầu).
4. Repo Maven `maven-snapshots` cần được tạo dạng Maven2 hosted trong Nexus.

> Không cần tải Docker trên máy sinh viên để xem kết quả: GitHub Actions dựng dịch vụ, chạy Maven/Sonar, upload artifact Nexus và kích hoạt Jenkins job trên runner tạm. Xem `results/` và `screenshots/`.

## Thông tin sinh viên

Xem [ho_ten_mssv.txt](ho_ten_mssv.txt). Artifact được lưu ở Actions và Nexus trong lần chạy; không commit file `.env` hoặc credential.
