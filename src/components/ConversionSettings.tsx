"use client";

interface ConversionSettingsProps {
  duration: number;
  fps: number;
  width: number;
  onDurationChange: (value: number) => void;
  onFpsChange: (value: number) => void;
  onWidthChange: (value: number) => void;
  maxDuration?: number;
}

export function ConversionSettings({
  duration,
  fps,
  width,
  onDurationChange,
  onFpsChange,
  onWidthChange,
  maxDuration = 30,
}: ConversionSettingsProps) {
  return (
    <div className='w-full p-6 rounded-2xl bg-surface border border-border'>
      <h3 className='text-lg font-semibold text-foreground mb-6 flex items-center gap-2'>
        <svg
          className='w-5 h-5 text-primary'
          fill='none'
          viewBox='0 0 24 24'
          stroke='currentColor'
          strokeWidth={2}>
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            d='M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z'
          />
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'
          />
        </svg>
        GIF Settings
      </h3>

      <div className='space-y-6'>
        {/* Duration slider */}
        <div className='space-y-2'>
          <div className='flex justify-between items-center'>
            <label className='text-sm font-medium text-foreground'>Duration</label>
            <span className='text-sm font-mono text-primary bg-primary/10 px-2 py-0.5 rounded'>
              {duration}s
            </span>
          </div>
          <input
            type='range'
            min={1}
            max={maxDuration}
            value={duration}
            onChange={(e) => onDurationChange(Number(e.target.value))}
            className='w-full h-2 rounded-full appearance-none cursor-pointer slider-purple'
            style={{
              background: `linear-gradient(to right, var(--primary) 0%, var(--primary) ${
                (duration / maxDuration) * 100
              }%, var(--border) ${(duration / maxDuration) * 100}%, var(--border) 100%)`,
            }}
          />
          <div className='flex justify-between text-xs text-text-muted'>
            <span>1s</span>
            <span>{maxDuration}s</span>
          </div>
        </div>

        {/* FPS slider */}
        <div className='space-y-2'>
          <div className='flex justify-between items-center'>
            <label className='text-sm font-medium text-foreground'>Frame Rate</label>
            <span className='text-sm font-mono text-primary bg-primary/10 px-2 py-0.5 rounded'>
              {fps} FPS
            </span>
          </div>
          <input
            type='range'
            min={5}
            max={30}
            value={fps}
            onChange={(e) => onFpsChange(Number(e.target.value))}
            className='w-full h-2 rounded-full appearance-none cursor-pointer'
            style={{
              background: `linear-gradient(to right, var(--primary) 0%, var(--primary) ${
                ((fps - 5) / 25) * 100
              }%, var(--border) ${((fps - 5) / 25) * 100}%, var(--border) 100%)`,
            }}
          />
          <div className='flex justify-between text-xs text-text-muted'>
            <span>5 FPS</span>
            <span>30 FPS</span>
          </div>
        </div>

        {/* Width slider */}
        <div className='space-y-2'>
          <div className='flex justify-between items-center'>
            <label className='text-sm font-medium text-foreground'>Width</label>
            <span className='text-sm font-mono text-primary bg-primary/10 px-2 py-0.5 rounded'>
              {width}px
            </span>
          </div>
          <input
            type='range'
            min={200}
            max={800}
            step={20}
            value={width}
            onChange={(e) => onWidthChange(Number(e.target.value))}
            className='w-full h-2 rounded-full appearance-none cursor-pointer'
            style={{
              background: `linear-gradient(to right, var(--primary) 0%, var(--primary) ${
                ((width - 200) / 600) * 100
              }%, var(--border) ${((width - 200) / 600) * 100}%, var(--border) 100%)`,
            }}
          />
          <div className='flex justify-between text-xs text-text-muted'>
            <span>200px</span>
            <span>800px</span>
          </div>
        </div>
      </div>

      {/* Settings info */}
      <div className='mt-6 p-3 rounded-lg bg-primary/5 border border-primary/20'>
        <p className='text-xs text-text-muted flex items-start gap-2'>
          <svg
            className='w-4 h-4 text-primary flex-shrink-0 mt-0.5'
            fill='none'
            viewBox='0 0 24 24'
            stroke='currentColor'>
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
            />
          </svg>
          <span>
            Higher FPS and width will result in larger file sizes. For web use, 15 FPS and
            480px width is recommended.
          </span>
        </p>
      </div>
    </div>
  );
}
