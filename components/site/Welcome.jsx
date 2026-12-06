'use client';

import { Typewriter } from 'react-simple-typewriter';

export const Welcome = () => {
  return (
    <div className="text-center text-2xl">
      <h1 style={{ paddingTop: '4rem', margin: 'auto 0', fontWeight: 'normal' }}>
        {'Hello and welcome to Bangladesh Railway Station '}
        <span style={{ color: 'lightseagreen', fontWeight: 'bold' }}>
          <Typewriter
            words={[
              'Your journey begins here.',
              'We wish you a safe and pleasant trip.',
              'Wishing you a comfortable ride.',
              'Your adventure awaits. Welcome aboard!',
              "We're here to assist you on your journey. Bon voyage!",
            ]}
            loop={0}
            cursor
            cursorStyle="_"
            typeSpeed={80}
            deleteSpeed={30}
            delaySpeed={1000}
          />
        </span>
      </h1>
    </div>
  );
};