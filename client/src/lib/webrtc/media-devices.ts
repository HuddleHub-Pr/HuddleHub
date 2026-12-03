/**
 * Requests user camera and/or microphone MediaStream from the browser.
 */
export async function getLocalMediaStream(
  constraints: MediaStreamConstraints = { audio: true, video: true },
): Promise<MediaStream> {
  return navigator.mediaDevices.getUserMedia(constraints);
}

/**
 * Stops all tracks on a MediaStream to release hardware devices.
 */
export function stopMediaStream(stream: MediaStream | null | undefined): void {
  stream?.getTracks().forEach((track) => track.stop());
}
