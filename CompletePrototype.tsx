import { useEffect, useRef, useState } from 'react';
import { Button, Icon, WorkspaceSwitcher } from './App';
import LiveSelling from './LiveSelling';
import BuyerApp, { products } from './BuyerApp';
import Marketplace from './Marketplace';
import Livestream from './Livestream';
import EyesWallet from './EyesWallet';
import MerchantApp from './MerchantApp';
import PlatformAdmin from './PlatformAdmin';
import { AccountSignup, BusinessRegistration, useAccount } from './UserAccount';
import { merchantStore, syncCatalog, writeLocal, type PrototypeTarget } from './prototypeBridge';

function initialTarget(): PrototypeTarget {
  const route = window.location.hash.slice(1);
  if (route.startsWith('app/')) {
    const [path, query = ''] = route.slice(4).split('?');
    const [app, ...legacyPath] = path.split('/');
    const params = new URLSearchParams(query);
    if (['buyer', 'market', 'live', 'wallet', 'merchant'].includes(app)) {
      let screen = params.get('screen') || legacyPath.join('/') || undefined;
      if (app === 'buyer') {
        if (['Home', 'Following', 'Videos'].includes(screen ?? '')) screen = 'Live';
        else if (screen && !['Live', 'Discovery', 'Upcoming', 'Profile', 'Merchant', 'Search', 'Notifications', 'Followed merchants'].includes(screen)) screen = 'Live';
        screen ??= 'Live';
      }
      if (app === 'market' && screen && !['Shop', 'Listing', 'Search', 'Storefront', 'Categories', 'Merchants', 'Product', 'Cart', 'Checkout', 'Confirmation', 'Orders', 'Tracking'].includes(screen)) screen = 'Shop';
      if (app === 'market') screen ??= 'Shop';
      if (app === 'merchant' && screen && !['Overview', 'Products', 'Inventory', 'Orders', 'Sales analytics', 'Livestreams', 'AI Buy Icons', 'Wallet', 'VIP referrals', 'VIP leaderboard', 'Prize status', 'Membership', 'Annual subscription', 'Renewal', 'Registration', 'Verification'].includes(screen)) screen = 'Overview';
      if (app === 'merchant') screen ??= 'Overview';
      if (app === 'wallet' && screen && !['Overview', 'Top up', 'Gift catalog', 'Live gifting', 'Transactions', 'Earnings', 'Gift transactions', 'Withdrawals'].includes(screen)) screen = params.get('role') === 'Merchant' ? 'Earnings' : 'Overview';
      if (app === 'wallet') screen ??= params.get('role') === 'Merchant' ? 'Earnings' : 'Overview';
      if (app === 'live') screen = undefined;
      const numericParam = (key: string) => {
        const raw = params.get(key);
        if (raw === null || raw.trim() === '') return undefined;
        const value = Number(raw);
        return Number.isSafeInteger(value) && value >= 0 ? value : undefined;
      };
      const merchant = numericParam('merchant') ?? (app === 'buyer' ? 1 : app === 'live' || app === 'wallet' ? 0 : undefined);
      return {
        app: app as PrototypeTarget['app'],
        ...(screen ? { screen } : {}),
        ...(merchant !== undefined ? { merchant } : {}),
        ...(numericParam('product') !== undefined ? { product: numericParam('product') } : {}),
        ...(['Buyer', 'Merchant'].includes(params.get('role') || '') ? { role: params.get('role')! } : app === 'live' || app === 'wallet' ? { role: 'Buyer' } : {}),
        ...(params.get('gift') === 'true' ? { gift: true } : {}),
        ...(params.get('setup') === 'true' ? { setup: true } : {}),
        ...(params.get('demo') === 'true' ? { demo: true } : {}),
      };
    }
    return { app: 'buyer', screen: 'Live', merchant: 1 };
  }
  const query = new URLSearchParams(window.location.search);
  if (query.has('live')) return { app: 'live', merchant: Number(query.get('live')) || 0, role: 'Buyer' };
  if (query.has('ref')) return { app: 'market', screen: 'Shop' };
  return { app: 'buyer', screen: 'Live', merchant: 1 };
}
function targetUrl(target: PrototypeTarget) {
  const params = new URLSearchParams();
  if (target.screen) params.set('screen', target.screen);
  if (target.merchant !== undefined) params.set('merchant', String(target.merchant));
  if (target.product !== undefined) params.set('product', String(target.product));
  if (target.role) params.set('role', target.role);
  if (target.gift) params.set('gift', 'true');
  if (target.setup) params.set('setup', 'true');
  if (target.demo) params.set('demo', 'true');
  const query = params.toString();
  return `${window.location.pathname}${window.location.search}#app/${target.app}${query ? `?${query}` : ''}`;
}
export default function CompletePrototype({ onDesignSystem, entry }: { onDesignSystem: () => void; entry?: PrototypeTarget }) {
  const [target, setTarget] = useState<PrototypeTarget>(() => {
    const initial = entry ?? initialTarget();
    return initial.app === 'admin' ? { app: 'buyer', screen: 'Live', merchant: 1 } : initial;
  });
  const [accountScreen, setAccountScreen] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const { account } = useAccount();
  const businessId = account?.businessMerchant ?? undefined;
  const lastLive = useRef<PrototypeTarget>({ app: 'live', merchant: 1, role: 'Buyer' });
  useEffect(() => {
    writeLocal('thread-merchant-v1', merchantStore()); syncCatalog();
    window.history.replaceState({ prototypeTarget: target }, '', targetUrl(target));
    const pop = (event: PopStateEvent) => {
      setAccountScreen(null);
      const restored = event.state?.prototypeTarget ?? initialTarget();
      if (restored.app === 'admin') {
        const fallback: PrototypeTarget = { app: 'buyer', screen: 'Live', merchant: 1 };
        setTarget(fallback);
        window.history.replaceState({ prototypeTarget: fallback }, '', targetUrl(fallback));
      } else setTarget(restored);
      setVersion(v => v + 1);
    };
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, []);
  useEffect(() => {
    const needsMerchantProfile = (target.app === 'merchant' && !target.demo) || (target.role === 'Merchant' && ['live', 'wallet'].includes(target.app));
    if (!needsMerchantProfile || businessId !== undefined) return;
    const fallback: PrototypeTarget = { app: 'buyer', screen: 'Live', merchant: 1 };
    setTarget(fallback);
    window.history.replaceState({ prototypeTarget: fallback }, '', targetUrl(fallback));
  }, [target.app, target.role, target.demo, businessId]);
  function navigate(next: PrototypeTarget, preserveComponent = false) {
    if (next.app === 'admin') {
      const fallback: PrototypeTarget = { app: 'buyer', screen: 'Live', merchant: 1 };
      setTarget(fallback);
      window.history.replaceState({ prototypeTarget: fallback }, '', targetUrl(fallback));
      setVersion(v => v + 1);
      return;
    }
    syncCatalog(); setAccountScreen(null); setTarget(next);
    if (!preserveComponent || next.app !== target.app) setVersion(v => v + 1);
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.history.pushState({ prototypeTarget: next }, '', targetUrl(next));
  }
  function business(screen = 'Overview') {
    if (!account) { setAccountScreen('signup'); return; }
    if (businessId === undefined) { setAccountScreen('business'); return; }
    navigate({ app: 'merchant', merchant: businessId, screen });
  }
  function exit(view: string, merchant = target.merchant ?? 1, role = target.role ?? 'Buyer') {
    if (view === 'SignUp') { setAccountScreen('signup'); return; }
    if (view === 'BusinessRegistration') {
      setAccountScreen(account ? 'business' : 'signup'); return;
    }
    if (view === 'MerchantApp' || view === 'MerchantOrders') {
      business(view === 'MerchantOrders' ? 'Orders' : 'Overview'); return;
    }
    if (view === 'Live') {
      navigate({ app: 'buyer', screen: 'Live', merchant }); return;
    }
    if (view === 'Home') { navigate({ app: 'buyer', screen: 'Live', merchant }); return; }
    if (view === 'Upcoming') { navigate({ app: 'buyer', screen: 'Upcoming', merchant }); return; }
    if (view === 'Discovery') { navigate({ app: 'buyer', screen: 'Discovery', merchant }); return; }
    if (view === 'My Orders') { navigate({ app: 'market', screen: 'Orders', merchant }); return; }
    if (view === 'Wallet') {
      lastLive.current = { app: 'live', merchant, role, gift: role === 'Buyer' };
      navigate({ app: 'wallet', merchant, role, screen: role === 'Merchant' ? 'Earnings' : 'Overview' }); return;
    }
    if (view === 'Shop') { navigate({ app: 'market', screen: 'Shop' }); return; }
    navigate({ app: 'buyer', screen: view, merchant });
  }
  function merchantExit(view: string) {
    if (view === 'Live' && businessId !== undefined) {
      syncCatalog();
      if (!products.some(p => p.merchant === businessId && p.available)) { business('Products'); return; }
      navigate({ app: 'live', merchant: businessId, role: 'Merchant', setup: true }); return;
    }
    if (view === 'Wallet' && businessId !== undefined) {
      navigate({ app: 'wallet', merchant: businessId, role: 'Merchant', screen: 'Earnings' }); return;
    }
    exit(view);
  }
  function switchWorkspace(workspace: 'user' | 'business') {
    if (workspace === 'user') {
      navigate({ app: 'buyer', screen: 'Live', merchant: 1 });
    } else if (businessId !== undefined) {
      navigate({ app: 'merchant', merchant: businessId, screen: 'Overview' });
    } else {
      navigate({ app: 'merchant', merchant: 1, screen: 'Overview', demo: true });
    }
  }
  if (accountScreen) return <div className="min-h-dvh bg-canvas font-sans text-ink">
    <header className="border-b border-line bg-white px-6 py-4"><div className="mx-auto flex max-w-5xl items-center justify-between"><button onClick={() => navigate({ app: 'buyer', screen: 'Live' })} className="min-h-11 text-3xl font-semibold tracking-tighter">thread<span className="text-purple-700">.</span></button><Button variant="ghost" onClick={() => navigate({ app: 'buyer', screen: 'Profile' })}>Back to profile <Icon name="arrow" className="w-4 h-4"/></Button></div></header>
    {accountScreen === 'signup' ? <AccountSignup onDone={() => navigate({ app: 'buyer', screen: 'Profile' })}/> : <BusinessRegistration onDone={id => navigate({ app: 'merchant', merchant: id, screen: 'Membership' })}/>}
  </div>;
  const key = `${target.app}-${version}`;
  if (target.app === 'buyer' && ['Home', 'Live', 'Discovery', 'Upcoming', 'Following', 'Videos'].includes(target.screen ?? 'Live')) return <LiveSelling key={key} initialScreen={target.screen === 'Upcoming' ? 'upcoming' : target.screen === 'Discovery' ? 'discovery' : 'home'} onDesignSystem={onDesignSystem} onOpenPrototype={navigate} onWorkspaceChange={switchWorkspace} onScreenNavigate={screen => navigate({ app: 'buyer', screen: screen === 'upcoming' ? 'Upcoming' : screen === 'discovery' ? 'Discovery' : 'Live', merchant: target.merchant ?? 1 }, true)}/>;
  if (target.app === 'buyer') return <BuyerApp key={key} initialView={target.screen} initialMerchant={target.merchant} onDesignSystem={onDesignSystem} onNavigate={(view, id, product) => {
    if (view === 'Product') navigate({ app: 'market', screen: 'Product', product, merchant: id });
    else if (view === 'Merchant') navigate({ app: 'buyer', screen: 'Merchant', merchant: id });
    else if (view === 'MerchantPreview') navigate({ app: 'merchant', screen: 'Overview', merchant: 1, demo: true });
    else if (view === 'OpenLivestream') { lastLive.current = { app: 'live', merchant: id, role: 'Buyer' }; navigate(lastLive.current); }
    else exit(view, id);
  }} onWorkspaceChange={switchWorkspace}/>;
  if (target.app === 'market') return <Marketplace key={key} initialProduct={target.product} initialScreen={target.screen} initialMerchant={target.merchant} businessMerchant={businessId} onDesignSystem={onDesignSystem} onBuyer={view => exit(view)} onRoute={screen => navigate({ ...target, screen }, true)} onWorkspaceChange={switchWorkspace}/>;
  if (target.app === 'live') return <Livestream key={key} accountMode accountMerchant={businessId} initialMerchant={target.merchant} initialRole={target.role} initialGift={target.gift} initialSetup={target.setup} onDesignSystem={onDesignSystem} onWorkspaceChange={switchWorkspace} onExit={(view, id, role) => {
    if (view === 'Wallet' && role === 'Buyer') {
      lastLive.current = { ...target, merchant: id, role, gift: true, setup: false };
      navigate({ app: 'wallet', merchant: id, role: 'Buyer', screen: 'Top up' });
    } else exit(view, id, role);
  }} onPurchase={(product, checkout) => {
    lastLive.current = { ...target, setup: false, gift: false };
    navigate({ app: 'market', product, merchant: products[product].merchant, screen: checkout ? 'Cart' : 'Product' });
  }}/>;
  if (target.app === 'wallet') return <EyesWallet key={key} accountMode initialView={target.screen} initialRole={target.role} initialMerchant={target.merchant} returnToLive={target.role !== 'Merchant'} onDesignSystem={onDesignSystem} onWorkspaceChange={switchWorkspace} onExit={view => view === 'Live' ? navigate(lastLive.current) : exit(view, target.merchant)}/>;
  if (target.app === 'merchant' && businessId !== undefined && !target.demo) return <div><div className="border-b border-line bg-white px-5 py-2 lg:pl-68"><div className="mx-auto flex max-w-7xl items-center justify-between gap-4"><p className="text-sm font-medium text-muted">Business account</p><div className="w-full max-w-xs"><WorkspaceSwitcher active="business" onSelect={switchWorkspace}/></div></div></div><MerchantApp key={key} accountBound initialView={target.screen} initialMerchant={businessId} onDesignSystem={onDesignSystem} onExit={merchantExit} onRoute={screen => navigate({ app: 'merchant', merchant: businessId, screen }, true)}/></div>;
  if (target.app === 'merchant' && target.demo) return <div><div className="border-b border-line bg-white px-5 py-2 lg:pl-68"><div className="mx-auto flex max-w-7xl items-center justify-between gap-4"><p className="text-sm font-medium text-muted">Business preview · Sample data</p><div className="w-full max-w-xs"><WorkspaceSwitcher active="business" onSelect={switchWorkspace}/></div></div></div><MerchantApp key={key} initialView={target.screen} initialMerchant={target.merchant ?? 1} onDesignSystem={onDesignSystem} onExit={view => exit(view)} onRoute={screen => navigate({ ...target, screen }, true)}/></div>;
  if (target.app === 'admin') return <PlatformAdmin key={key} initialView={target.screen?.split('|')[0]} initialTab={target.screen?.split('|')[1]} onDesignSystem={onDesignSystem} onExit={() => navigate({ app: 'buyer', screen: 'Live' })}/>;
  return <LiveSelling key={key} onDesignSystem={onDesignSystem} initialScreen="home" onOpenPrototype={navigate} onWorkspaceChange={switchWorkspace} onScreenNavigate={screen => navigate({ app: 'buyer', screen: screen === 'upcoming' ? 'Upcoming' : screen === 'discovery' ? 'Discovery' : 'Live' }, true)}/>;
}
