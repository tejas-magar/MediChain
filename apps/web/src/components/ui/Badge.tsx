import React from 'react';

export type BadgeStatus =
  | 'verified'
  | 'pending'
  | 'revoked'
  | 'neutral'
  | 'info'
  | 'success'
  | 'warning'
  | 'danger';

export type BadgeVariant =
  | 'subtle'
  | 'outline'
  | 'solid'
  | 'success'
  | 'warning'
  | 'danger'
  | 'neutral';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status?: BadgeStatus;
  variant?: BadgeVariant;
  showDot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  status = 'neutral',
  variant = 'subtle',
  showDot = true,
  children,
  className = '',
  ...props
}) => {
  // Normalize status if variant was passed as a status alias (e.g. variant="success")
  let effectiveStatus: 'verified' | 'pending' | 'revoked' | 'neutral' | 'info' = 'neutral';
  let effectiveVariant: 'subtle' | 'outline' | 'solid' = 'subtle';

  const raw = (variant === 'success' || variant === 'warning' || variant === 'danger' || variant === 'neutral')
    ? variant
    : status;

  if (raw === 'verified' || raw === 'success') effectiveStatus = 'verified';
  else if (raw === 'pending' || raw === 'warning') effectiveStatus = 'pending';
  else if (raw === 'revoked' || raw === 'danger') effectiveStatus = 'revoked';
  else if (raw === 'info') effectiveStatus = 'info';
  else effectiveStatus = 'neutral';

  if (variant === 'outline' || variant === 'solid') {
    effectiveVariant = variant;
  }

  const baseClasses =
    'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium tracking-wide uppercase font-mono select-none';

  const statusConfig = {
    verified: {
      subtle: 'bg-[#D4EEDB] text-[#163925] border border-[#B8E3C3]',
      outline: 'bg-transparent text-[#163925] border border-[#4BA86E]',
      solid: 'bg-[#2D7F4E] text-white border border-transparent',
      dot: 'bg-[#2D7F4E]',
    },
    pending: {
      subtle: 'bg-[#FDE88E] text-[#653812] border border-[#FBD85E]',
      outline: 'bg-transparent text-[#653812] border border-[#EAA316]',
      solid: 'bg-[#C77C0B] text-white border border-transparent',
      dot: 'bg-[#C77C0B]',
    },
    revoked: {
      subtle: 'bg-[#FFEAE5] text-[#9B1C04] border border-[#FFC8BD]',
      outline: 'bg-transparent text-[#9B1C04] border border-[#FF7A59]',
      solid: 'bg-[#DC350D] text-white border border-transparent',
      dot: 'bg-[#FF7A59]',
    },
    neutral: {
      subtle: 'bg-[#F1F3F5] text-[#374151] border border-[#E5E7EB]',
      outline: 'bg-transparent text-[#374151] border border-[#D1D5DB]',
      solid: 'bg-[#181A20] text-white border border-transparent',
      dot: 'bg-[#9CA3AF]',
    },
    info: {
      subtle: 'bg-[#C0E6EE] text-[#133842] border border-[#97D5E2]',
      outline: 'bg-transparent text-[#133842] border border-[#58B6CA]',
      solid: 'bg-[#207286] text-white border border-transparent',
      dot: 'bg-[#2C96AD]',
    },
  };

  const currentStyles = statusConfig[effectiveStatus];

  return (
    <span
      className={`${baseClasses} ${currentStyles[effectiveVariant]} ${className}`}
      {...props}
    >
      {showDot && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${currentStyles.dot}`}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
};
