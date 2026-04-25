import { useState, useRef, useEffect } from 'react';
import { Mic, ArrowUp } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export default function InputOrb({ onSubmit }) {
  const [text, setText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [errorLine, setErrorLine] = useState('');
  const [isShaking, setIsShaking] = useState(false);
  
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Setup Web Speech API
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; ++i) {
          transcript += event.results[i][0].transcript;
        }
        setText(transcript);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
        // We will not auto submit right away, but we could wrap it in a setTimeout
      };
    }
  }, []);

  const toggleVoice = () => {
    if (!recognitionRef.current) {
      setErrorLine('Voice not supported in this browser');
      return;
    }
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setText('');
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const handleSubmit = () => {
    if (text.length < 5) {
      setErrorLine('Tell me a bit more...');
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      return;
    }
    onSubmit(text);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const hasText = text.trim().length > 0;

  return (
    <div className="relative w-full max-w-[80vw] sm:max-w-md flex flex-col items-center">
      {/* Orb Background */}
      <div 
        className={twMerge(
          "absolute inset-0 bg-(--color-ember) rounded-full blur-[100px] opacity-0 transition-opacity duration-1000",
          (hasText || isRecording) ? "opacity-20 animate-pulse-fast" : "opacity-0"
        )}
      />

      <div 
        className={twMerge(
          "relative flex items-center justify-center w-[20rem] min-h-[12rem] sm:w-[28rem] sm:min-h-[14rem]",
          "transition-all duration-700 ease-out z-10",
          isShaking && "animate-shake",
          (hasText || isRecording) ? "scale-105" : "animate-breathe"
        )}
      >
        <div className="absolute inset-0 border border-(--color-ember)/10 rounded-full flex items-center justify-center shadow-[0_0_50px_var(--color-glow)]">
          <div className="absolute inset-[15%] border border-(--color-mist)/10 rounded-full" />
        </div>

        <div className="relative w-[80%] max-w-[20rem] flex flex-col items-center gap-4 z-20">
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setErrorLine('');
            }}
            onKeyDown={handleKeyDown}
            placeholder="What have you been putting off?"
            className={twMerge(
              "w-full bg-transparent border-none outline-none resize-none text-center",
              "text-[1.4rem] text-(--color-paper) placeholder:(--color-mist)/50 font-dm-sans",
              "transition-colors duration-300"
            )}
            rows={Math.max(1, Math.min(3, text.split('\n').length))}
          />

          <div className="flex items-center gap-3">
            {hasText && (
              <button 
                onClick={handleSubmit}
                className="p-3 rounded-full bg-(--color-ember) text-(--color-void) hover:bg-(--color-paper) transition-colors flex items-center justify-center shadow-lg"
              >
                <ArrowUp size={20} />
              </button>
            )}
            
            <button 
              onClick={toggleVoice}
              className={twMerge(
                "p-3 rounded-full border border-(--color-mist)/30 transition-all",
                isRecording ? "bg-(--color-ember) text-(--color-void) animate-pulse-fast border-transparent" : "text-(--color-mist) hover:text-(--color-paper) hover:border-(--color-paper)/50"
              )}
              title="Voice Input"
            >
              <Mic size={20} />
            </button>
          </div>
          
        </div>
      </div>

      <div className="mt-8 text-center min-h-[1.5rem]">
        {errorLine ? (
          <span className="text-(--color-ember) text-sm">{errorLine}</span>
        ) : (
           <span className="text-(--color-mist) text-sm opacity-50">or speak it</span>
        )}
      </div>
      
      {text.length > 500 && (
         <div className="mt-2 text-(--color-mist) text-xs">
           {text.length} / 500 characters
         </div>
      )}
    </div>
  );
}
