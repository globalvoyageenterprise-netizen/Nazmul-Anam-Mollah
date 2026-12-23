import React from 'react';
import { useLanguage } from '../context/LanguageContext';

interface AdBannerProps {
  slotId?: string;
  format?: 'auto' | 'rectangle' | 'horizontal' | 'vertical';
  className?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({
  slotId = 'default-ad-slot',
  format = 'auto',
  className = '',
}) => {
  const { t } = useLanguage();
  const publisherId = 'ca-pub-XXXXXXXXXXXXXXXX'; // User can replace with their AdSense ID

  return (
    <div
      className={`my-8 p-4 rounded-2xl border border-dashed theme-border-strong theme-surface-muted text-center flex flex-col items-center justify-center gap-2 overflow-hidden ${className}`}
    >
      <span className="text-[10px] font-mono theme-text-muted uppercase tracking-widest">
        {t('বিজ্ঞাপন · Google AdSense', 'Advertisement · Google AdSense')}
      </span>

      {/* Responsive AdSense Ad Unit Container */}
      <div className="w-full min-h-[90px] flex items-center justify-center text-xs theme-text-secondary">
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%' }}
          data-ad-client={publisherId}
          data-ad-slot={slotId}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
        <div className="py-6 px-4 text-center">
          <p className="font-semibold theme-text-primary text-xs">
            {t(
              'স্মার্ট রেস্পন্সিভ অ্যাডসেন্স স্পেস (আপনার এডসেন্স কোড এখানে যুক্ত করুন)',
              'Smart Responsive AdSense Slot (Insert your AdSense code here)',
            )}
          </p>
          <p className="text-[11px] theme-text-muted mt-1">
            Slot ID: {slotId}
          </p>
        </div>
      </div>
    </div>
  );
};
