import type { NetError } from '../bong-bong-bum/net';
import type { Action, SeatView } from './engine';

// Tin nhắn qua mạng của Xì Tố, đi trên lớp PeerJS dùng chung (bong-bong-bum/net.ts) với tiền tố
// riêng. Chủ phòng ngồi ghế 0, giữ bộ bài và cả hai khẩu súng; khách chỉ gửi lựa chọn của mình và
// nhận lại bản đã che (viewFor): không có bộ bài, không có lá tẩy của chủ phòng, không biết ổ có đạn.
// Chủ phòng vẫn có thể đọc được những thứ đó trong bộ nhớ máy mình: đây là trò chơi giữa bạn bè, tiền
// trong game là tiền ảo.

export const PREFIX = 'xito-v1-';
export const PROTOCOL = 1;
export const ROOM_PATH = '/games/xi-to';

export type ToHost =
  | { t: 'hello'; name: string; token: string; protocol: number }
  | { t: 'pick'; index: number }
  | { t: 'act'; action: Action }
  | { t: 'ping' };

export type ToClient =
  | { t: 'welcome' }
  | { t: 'reject'; reason: NetError }
  /** Phòng chờ: tên hai ghế, ghế 1 rỗng là chưa có ai. */
  | { t: 'lobby'; names: [string, string] }
  | { t: 'state'; view: SeatView }
  | { t: 'closed' }
  | { t: 'ping' };

export const HEARTBEAT_MS = 2000;
export const HEARTBEAT_TIMEOUT = 20_000;

export const ERROR_TEXT: Record<NetError, string> = {
  broker: 'Không kết nối được máy môi giới để tạo hoặc vào phòng. Kiểm tra mạng rồi thử lại.',
  notFound: 'Không tìm thấy phòng này. Có thể mã sai, hoặc chủ phòng đã đóng phòng.',
  full: 'Bàn đã đủ hai người.',
  started: 'Bàn đang đánh dở. Chờ trận xong rồi vào lại nhé.',
  kicked: 'Bạn đã bị mời ra khỏi bàn.',
  reclaim: 'Không mở lại được phòng cũ. Hãy tạo phòng mới và mời lại bạn.',
  version: 'Phiên bản game của bạn và chủ phòng khác nhau. Tải lại trang rồi thử lại.',
  hostLeft: 'Chủ phòng đã rời bàn, phòng đã đóng.',
  lost: 'Mất kết nối với chủ phòng.',
  browser:
    'Trình duyệt này không hỗ trợ chơi qua mạng (WebRTC). Thử Chrome, Safari hoặc Firefox bản mới.',
};
