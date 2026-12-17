import { Lock, RefreshCw, Globe, ShieldAlert, X } from 'lucide-react';
import type { Language } from '../types';
import { tr } from '../utils/translations';

interface Props {
  onDismiss?: () => void;
  language?: Language;
}

export default function MicrophonePermissionHelp({ onDismiss, language = 'te' }: Props) {
  return (
    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs space-y-3 relative">
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="absolute top-3 right-3 text-amber-800 hover:text-amber-950 p-1"
          aria-label="Dismiss help"
        >
          <X size={15} />
        </button>
      )}

      <div className="flex items-center gap-2 text-amber-900 font-extrabold text-sm">
        <ShieldAlert size={18} className="text-amber-700 shrink-0" />
        <span>
          {tr(language, 'Microphone Permission Guide', 'మైక్రోఫోన్ అనుమతి గైడ్', 'माइक्रोफ़ोन अनुमति गाइड')}
        </span>
      </div>

      <p className="text-amber-900/80 text-[11px] leading-relaxed">
        {tr(
          language,
          'Browser microphone access is required for real-time speech recognition. Follow these steps:',
          'మీ వాయిస్ రికార్డ్ చేయడానికి బ్రౌజర్ అనుమతి అవసరం. దయచేసి క్రింది దశలను అనుసరించండి:',
          'रीयल-टाइम आवाज़ पहचानने के लिए ब्राउज़र माइक्रोफ़ोन अनुमति आवश्यक है। इन चरणों का पालन करें:'
        )}
      </p>

      <ol className="space-y-1.5 text-[11px] font-semibold text-amber-950 pl-1 list-decimal list-inside">
        <li>
          <strong className="font-extrabold">
            {tr(language, 'Use Google Chrome for the demo', 'Google Chrome బ్రౌజర్ ఉపయోగించండి', 'डेमो के लिए Google Chrome का उपयोग करें')}
          </strong>{' '}
          ({tr(language, 'for optimal Web Speech recognition', 'ఉత్తమ గుర్తింపు కోసం', 'सर्वश्रेष्ठ पहचान के लिए')})
        </li>
        <li>
          <strong className="font-extrabold">
            {tr(language, 'Select the lock/tune icon in the address bar', 'అడ్రస్ బార్‌లోని లాక్ (Lock) ఐకాన్ క్లిక్ చేయండి', 'एड्रेस बार में लॉक (Lock) आइकन पर क्लिक करें')}
          </strong>
        </li>
        <li>
          <strong className="font-extrabold">
            {tr(language, 'Allow microphone access for this site', 'మైక్రోఫోన్ యాక్సెస్ "Allow" చేయండి', 'इस साइट के लिए माइक्रोफ़ोन एक्सेस की अनुमति दें')}
          </strong>
        </li>
        <li>
          <strong className="font-extrabold">
            {tr(language, 'Reload the page and try speaking again', 'పేజీని రీలోడ్ చేసి మళ్లీ మాట్లాడండి', 'पेज को रीलोड करें और पुनः बोलें')}
          </strong>
        </li>
      </ol>
    </div>
  );
}
