# Antigravity Discord Bot (파이고시프트)

이 프로젝트는 Antigravity AI 에이전트를 Discord를 통해 원격으로 제어하고 모니터링할 수 있게 해주는 봇입니다.

## ⚠️ 보안 주의사항
이 봇은 사용자 PC의 파일 읽기/쓰기 및 명령 실행 권한을 가진 Antigravity에 연결됩니다. 
1. **.env 파일을 절대 공개하지 마세요.**
2. `DISCORD_ALLOWED_USER_ID`를 본인의 ID로 정확히 설정하여 타인의 접근을 차단하세요.
3. 가급적 개인 정보가 없는 독립된 환경에서 사용하시길 권장합니다.

## 🚀 주요 기능
1. **메시지 전달**: Discord 메시지를 Antigravity로 전송하고 응답을 받습니다.
2. **상태 확인**: `/status` 명령어로 Antigravity와의 연결 상태를 확인합니다.
3. **원격 제어**: 어디서든 Discord만 있다면 PC에 있는 AI 에이전트와 대화할 수 있습니다.

## 🛠️ 사전 준비
1. **Discord Bot 생성**: [Discord Developer Portal](https://discord.com/developers/applications)에서 봇을 만들고 토큰을 발급받으세요.
   - `MESSAGE CONTENT INTENT`를 반드시 활성화해야 합니다.
2. **Antigravity 디버그 모드**: Antigravity를 실행할 때 `--remote-debugging-port=9222` 인수를 추가해야 합니다.

## 📦 설치 및 실행
1. 저장소 클론:
   ```bash
   git clone https://github.com/freudpark/anti_discord_bot.git
   cd anti_discord_bot
   ```
2. 종속성 설치:
   ```bash
   npm install
   ```
3. 환경 변수 설정: `.env` 파일을 생성하고 다음 내용을 입력합니다.
   ```env
   DISCORD_BOT_TOKEN=발급받은_토큰
   DISCORD_ALLOWED_USER_ID=본인의_디스코드_ID
   ```
4. 실행:
   ```bash
   npm start
   ```

## 🛠️ 기술 사양
- **Language**: Node.js (ES Modules)
- **Library**: Discord.js v14
- **Connection**: Chrome DevTools Protocol (CDP) via WebSocket

## 📜 라이선스
MIT License
