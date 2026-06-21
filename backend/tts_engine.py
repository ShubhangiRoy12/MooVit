import pyttsx3
import threading
import queue


class VoiceAlertSystem:
    def __init__(self, rate=160, volume=1.0):
        # Initialize the TTS engine
        self.engine = pyttsx3.init()
        self.engine.setProperty("rate", rate)  # Speed of speech
        self.engine.setProperty("volume", volume)  # Volume levels (0.0 to 1.0)

        # Priority queue handling to process safety alerts without blocking main threads
        self.alert_queue = queue.Queue()
        self.is_running = True

        # Start a background worker thread for audio execution
        self.worker_thread = threading.Thread(target=self._process_queue, daemon=True)
        self.worker_thread.start()

    def _process_queue(self):
        while self.is_running:
            try:
                # Retrieve the next text alert from queue with a brief timeout
                text = self.alert_queue.get(timeout=1.0)
                if text:
                    self.engine.say(text)
                    self.engine.runAndWait()
                self.alert_queue.task_done()
            except queue.Empty:
                continue

    def trigger_alert(self, message: str):
        """Public method to push high-priority alerts onto the speech thread queue."""
        if message:
            self.alert_queue.put(message)

    def shutdown(self):
        self.is_running = False
        self.worker_thread.join()


# Simple integration test wrapper
if __name__ == "__main__":
    alert_system = VoiceAlertSystem()
    print("TTS Engine running... dispatching test safety announcements.")
    alert_system.trigger_alert("Warning. Vehicle approaching on your left.")
    alert_system.trigger_alert("Signal changed to red. Stop walking.")
