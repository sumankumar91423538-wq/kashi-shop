import { useNavigate } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';
import EmptyState from '../components/ui/EmptyState';
import PillButton from '../components/ui/PillButton';
import DoodlePattern from '../components/ui/DoodlePattern';
import { STRINGS } from '../config/strings';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-full bg-brand-cream pb-10">
      <header className="relative overflow-hidden bg-brand-red px-5 pb-12 pt-9 text-brand-cream on-red">
        <DoodlePattern className="text-white opacity-[0.14]" />
        <p className="font-display relative z-10 text-[9px] uppercase tracking-[0.25em] text-brand-cream/65">
          {STRINGS.splash.kicker}
        </p>
        <h1 className="font-display relative z-10 mt-3 text-[clamp(58px,18vw,78px)] leading-[0.8]">
          404
        </h1>
        <p className="font-display relative z-10 mt-2 text-[26px] uppercase leading-none text-brand-cream/50">
          Off the menu
        </p>
      </header>

      <main className="relative z-10 -mt-6 rounded-t-[32px] bg-brand-cream px-5 pb-8 pt-6">
        <EmptyState
          icon={Compass}
          title="This plate is empty."
          text="That page slipped off the tray. Head back to the shop and pick something hot."
          action={
            <PillButton
              variant="red"
              trailingIcon={ArrowRight}
              onClick={() => navigate('/')}
            >
              {STRINGS.common.back}
            </PillButton>
          }
        />
      </main>
    </div>
  );
}
