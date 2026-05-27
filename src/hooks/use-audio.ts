
"use client"

import { useState, useEffect, useCallback, useRef } from 'react';

type AudioType = 'bgm' | 'bet' | 'win' | 'loss' | 'deal' | 'crash' | 'tiger_win' | 'dragon_win' | 'flight' | 'tick' | 'shoot' | 'splash';

const SOUNDS: Record<AudioType, string> = {
  bgm: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
  bet: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3',
  win: 'https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3',
  loss: 'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3',
  deal: 'https://assets.mixkit.co/active_storage/sfx/2006/2006-preview.mp3',
  crash: 'https://assets.mixkit.co/active_storage/sfx/2510/2510-preview.mp3',
  tiger_win: 'https://assets.mixkit.co/active_storage/sfx/2529/2529-preview.mp3',
  dragon_win: 'https://assets.mixkit.co/active_storage/sfx/2530/2530-preview.mp3',
  flight: 'https://assets.mixkit.co/active_storage/sfx/2567/2567-preview.mp3', 
  tick: 'https://assets.mixkit.co/active_storage/sfx/2572/2572-preview.mp3',
  shoot: 'https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3',
  splash: 'https://assets.mixkit.co/active_storage/sfx/1113/1113-preview.mp3',
};

export function useAudio() {
  const [isMuted, setIsMuted] = useState(false);
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({});

  const play = useCallback((type: AudioType, loop = false) => {
    if (isMuted) return;

    if (!audioRefs.current[type]) {
      const audio = new Audio(SOUNDS[type]);
      audioRefs.current[type] = audio;
    }

    const audio = audioRefs.current[type];
    audio.loop = loop;
    audio.currentTime = 0;
    
    audio.play().catch(err => console.log('Audio play blocked by browser:', err));
  }, [isMuted]);

  const stop = useCallback((type: AudioType) => {
    const audio = audioRefs.current[type];
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
  }, []);

  const toggleMute = () => {
    setIsMuted(prev => {
      const next = !prev;
      if (next) {
        Object.values(audioRefs.current).forEach(audio => audio.pause());
      }
      return next;
    });
  };

  return { play, stop, isMuted, toggleMute };
}
