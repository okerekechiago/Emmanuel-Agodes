import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageSquare, UserPlus, Info } from 'lucide-react';
import { Notification, NotificationType } from '@/types';
import { UserAvatar } from '@/features/users/components/UserAvatar';
import { formatRelativeTime } from '@/utils/formatters';
import { cn } from '@/utils/cn';

const typeIcons: Record<NotificationType, React.ReactNode> = {
  like: <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />,
  comment: <MessageSquare className="w-3.5 h-3.5 fill-indigo-400 text-indigo-400" />,
  follow: <UserPlus className="w-3.5 h-3.5 text-emerald-400" />,
  mention: <MessageSquare className="w-3.5 h-3.5 text-amber-400" />,
  system: <Info className="w-3.5 h-3.5 text-sky-400" />,
};

export const NotificationItem: React.FC<{
  notification: Notification;
  onRead: (id: string) => void;
  onClose?: () => void;
}> = ({ notification, onRead, onClose }) => {
  const handleClick = () => {
    if (!notification.isRead) {
      onRead(notification.id);
    }
    if (onClose) onClose();
  };

  const content = (
    <div
      onClick={handleClick}
      className={cn(
        'flex items-start gap-3 p-3.5 rounded-xl transition-colors cursor-pointer text-left',
        notification.isRead
          ? 'hover:bg-slate-800/40 opacity-75 hover:opacity-100'
          : 'bg-indigo-950/20 hover:bg-indigo-950/40 border border-indigo-500/20'
      )}
    >
      {notification.sender ? (
        <div className="relative shrink-0">
          <UserAvatar
            src={notification.sender.avatarUrl}
            name={notification.sender.displayName}
            size="sm"
          />
          <div className="absolute -bottom-1 -right-1 bg-slate-900 rounded-full p-0.5 shadow">
            {typeIcons[notification.type]}
          </div>
        </div>
      ) : (
        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0">
          {typeIcons[notification.type]}
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p className="text-xs text-slate-200 leading-snug">
          {notification.message}
        </p>
        <span className="text-[10px] text-slate-500 mt-1 block">
          {formatRelativeTime(notification.createdAt)}
        </span>
      </div>

      {notification.mediaThumbnailUrl && (
        <img
          src={notification.mediaThumbnailUrl}
          alt="Media thumbnail"
          className="w-10 h-10 object-cover rounded-lg shrink-0 border border-slate-800"
        />
      )}

      {!notification.isRead && (
        <div className="w-2 h-2 rounded-full bg-indigo-500 shrink-0 self-center" />
      )}
    </div>
  );

  if (notification.actionUrl) {
    return (
      <Link to={notification.actionUrl} className="block">
        {content}
      </Link>
    );
  }

  return content;
};
