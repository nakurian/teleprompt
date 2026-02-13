'use client';

interface PipLauncherProps {
  isSupported: boolean;
  isPipActive: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export default function PipLauncher({
  isSupported,
  isPipActive,
  onOpen,
  onClose,
}: PipLauncherProps) {
  if (!isSupported) {
    return <span className="text-yellow-500 text-xs">PiP not supported</span>;
  }

  if (isPipActive) {
    return (
      <button className="btn btn-danger" onClick={onClose}>
        Unfloat
      </button>
    );
  }

  return (
    <button className="btn btn-primary" onClick={onOpen}>
      Float
    </button>
  );
}
