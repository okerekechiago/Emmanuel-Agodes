import React, { useState } from 'react';
import { Copy, Check, Share2, Send } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { useToastStore } from '@/store/toastStore';
import { MediaItem } from '@/types';

export interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  media: MediaItem;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, media }) => {
  const [copied, setCopied] = useState(false);
  const { success } = useToastStore();

  const shareUrl = `${window.location.origin}/media/${media.id}`;
  const embedCode = `<iframe src="${shareUrl}" width="640" height="360" frameborder="0" allowfullscreen></iframe>`;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    success('Link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: media.title,
          text: `Check out "${media.title}" by ${media.creator.displayName} on AGODES!`,
          url: shareUrl,
        });
      } catch {
        // user cancelled
      }
    }
  };

  const shareToTwitter = () => {
    const text = encodeURIComponent(`Check out "${media.title}" by ${media.creator.displayName} on AGODES! #agodes`);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  const shareToTelegram = () => {
    window.open(`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(media.title)}`, '_blank');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Share Media"
      description="Share this creation with your community and friends"
      maxWidth="md"
    >
      <div className="space-y-5">
        {/* Social shortcut buttons */}
        <div className="flex items-center gap-3">
          {typeof navigator.share === 'function' && (
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              leftIcon={<Share2 className="w-4 h-4 text-indigo-400" />}
              onClick={handleNativeShare}
            >
              System Share
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={shareToTwitter}
          >
            <span className="font-bold mr-1">𝕏</span> Twitter
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            leftIcon={<Send className="w-4 h-4 text-blue-400" />}
            onClick={shareToTelegram}
          >
            Telegram
          </Button>
        </div>

        {/* Copy Direct Link */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Direct Link
          </label>
          <div className="flex items-center gap-2">
            <Input value={shareUrl} readOnly className="font-mono text-xs" />
            <Button
              variant={copied ? 'secondary' : 'primary'}
              size="md"
              onClick={() => handleCopy(shareUrl)}
              leftIcon={copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            >
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
        </div>

        {/* Embed code snippet */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
            Embed Code
          </label>
          <div className="flex items-center gap-2">
            <Input value={embedCode} readOnly className="font-mono text-xs text-slate-400" />
            <Button
              variant="outline"
              size="md"
              onClick={() => handleCopy(embedCode)}
              leftIcon={<Copy className="w-4 h-4" />}
            >
              Copy
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
