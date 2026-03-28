const int LED_PIN = 13;
const unsigned long HEARTBEAT_INTERVAL_MS = 1000;

unsigned long lastHeartbeatSentAt = 0;
String rxBuffer = "";

void setup() {
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, HIGH);
  Serial.begin(9600);
}

void sendHeartbeatIfDue() {
  unsigned long now = millis();
  if (now - lastHeartbeatSentAt >= HEARTBEAT_INTERVAL_MS) {
    Serial.println("HEARTBEAT");
    lastHeartbeatSentAt = now;
  }
}

void handleCommand(const String& cmd) {
  if (cmd == "FAIL") {
    digitalWrite(LED_PIN, LOW);
  } else if (cmd == "RECOVER") {
    digitalWrite(LED_PIN, HIGH);
  }
}

void readSerialNonBlocking() {
  while (Serial.available() > 0) {
    char c = (char)Serial.read();
    if (c == '\n' || c == '\r') {
      if (rxBuffer.length() > 0) {
        handleCommand(rxBuffer);
        rxBuffer = "";
      }
    } else {
      if (rxBuffer.length() < 32) {
        rxBuffer += c;
      } else {
        rxBuffer = "";
      }
    }
  }
}

void loop() {
  sendHeartbeatIfDue();
  readSerialNonBlocking();
}
