import RadioPlayer from '@/components/RadioPlayer';
import { InstallPrompt } from '@/components/InstallPrompt';
import { Helmet } from 'react-helmet-async';

const Index = () => {
  return (
    <>
      <Helmet>
        <title>Morthad Radio - Time-Synced Scheduled Radio</title>
        <meta name="description" content="Listen to Morthad Radio - a time-synced scheduled radio experience. Tune in during broadcast hours and hear exactly what everyone else is hearing." />
      </Helmet>
      <main>
        <RadioPlayer />
        <InstallPrompt />
      </main>
    </>
  );
};

export default Index;
