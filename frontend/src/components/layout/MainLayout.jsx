import { StickyCallButton } from '../common/StickyCallButton';
import { Footer } from './Footer';
import { Header } from './Header';

/**
 * Shared page shell combining Header, main landmark, Footer, and StickyCallButton.
 */
export function MainLayout({
  children,
  headerProps = {},
  footerProps = {},
  stickyCallProps = {},
  showStickyCall = true,
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-slate-50 text-slate-900">
      <Header {...headerProps} />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>

      <Footer {...footerProps} />

      {showStickyCall ? <StickyCallButton {...stickyCallProps} /> : null}
    </div>
  );
}
