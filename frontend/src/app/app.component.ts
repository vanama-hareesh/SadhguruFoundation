
import { Component, ViewChild, ElementRef } from '@angular/core';
import { Room, RemoteParticipant } from 'livekit-client';

@Component({
  selector: 'app-root',
  template: `
    <h2>LiveKit Full App</h2>
    <div *ngIf="errorMessage" style="color: darkred; margin-bottom: 8px">{{errorMessage}}</div>
    <div *ngIf="!joined">
      <input [(ngModel)]="roomName" placeholder="Room name"/>
      <input [(ngModel)]="userName" placeholder="User name"/>
      <button (click)="join()">Join</button>
    </div>
    <div *ngIf="joined">
      <h3>Local Video</h3>
      <video #localVideo autoplay muted playsinline></video>
      <h3>Remote Videos</h3>
      <div id="remote-videos"></div>
      <div style="margin-top:8px">
        <button (click)="leave()">Leave</button>
      </div>
    </div>
  `
})
export class AppComponent {
  @ViewChild('localVideo') localVideo!: ElementRef<HTMLVideoElement>;

  room?: Room;
  joined = false;
  roomName = '';
  userName = '';
  errorMessage = '';

  async join() {
    this.errorMessage = '';
    if (!this.roomName || !this.userName) {
      this.errorMessage = 'Please enter room and user names';
      return;
    }

    try {
      const backendUrl = (window as any).BACKEND_URL || (window as any).__env?.BACKEND_URL || 'http://localhost:5000';
      const res = await fetch(`${backendUrl.replace(/\/$/, '')}/api/token?room=${encodeURIComponent(this.roomName)}&user=${encodeURIComponent(this.userName)}`);
      if (!res.ok) throw new Error('Token request failed: ' + res.status);
      const data = await res.json();

      const room = new Room();
      room.on('disconnected', () => console.log('room disconnected'));
      room.on('participantConnected', p => console.log('participantConnected', p));
      room.on('trackSubscribed', (track, publication, participant) => console.log('trackSubscribed', track, participant));

      await room.connect('wss://video-conference-tsfi2po9.livekit.cloud', data.token);
      this.room = room;

      try {
        await (this.room.localParticipant as any).enableCameraAndMicrophone();
      } catch (e) {
        console.warn('enableCameraAndMicrophone failed, will try getUserMedia fallback', e);
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          const videoTracks = stream.getVideoTracks();
          if (videoTracks && videoTracks[0]) {
            this.localVideo.nativeElement.srcObject = new MediaStream([videoTracks[0]]);
            this.localVideo.nativeElement.play().catch(() => {});
          }
        } catch (e2) {
          console.warn('getUserMedia fallback failed', e2);
        }
      }

      setTimeout(() => {
        try {
          (this.room!.localParticipant.videoTrackPublications || []).forEach((pub: any) => {
            const t = (pub.videoTrack ?? pub.track) as any;
            if (t && t.attach) t.attach(this.localVideo.nativeElement);
          });
        } catch (e) { console.warn(e); }
      }, 500);

      (this.room.remoteParticipants || []).forEach((p: RemoteParticipant) => this.attachParticipantTracks(p));
      this.room.on('participantConnected', (p: RemoteParticipant) => this.attachParticipantTracks(p));

      this.room.on('trackSubscribed', (track: any, publication: any, participant: RemoteParticipant) => {
        if (track && track.kind === 'video') {
          const container = document.getElementById('remote-videos');
          if (!container) return;
          const videoEl = document.createElement('video');
          videoEl.autoplay = true;
          videoEl.playsInline = true;
          container.appendChild(videoEl);
          track.attach(videoEl);
        }
      });

      this.joined = true;
    } catch (err) {
      console.error('join error', err);
      this.errorMessage = (err && (err as any).message) ? (err as any).message : String(err);
    }
  }

  leave() {
    try {
      this.room?.disconnect();
    } catch (e) {}
    this.joined = false;
    this.room = undefined;
  }

  attachParticipantTracks(participant: RemoteParticipant) {
    const container = document.getElementById('remote-videos');
    if (!container) return;

    participant.videoTrackPublications.forEach((pub: any) => {
      if (pub.isSubscribed && pub.track) {
        const videoEl = document.createElement('video');
        videoEl.autoplay = true;
        videoEl.playsInline = true;
        container.appendChild(videoEl);
        pub.track.attach(videoEl);
      }
    });
  }
}
