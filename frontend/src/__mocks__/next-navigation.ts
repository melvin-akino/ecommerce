export const useRouter = () => ({
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
  prefetch: jest.fn(),
  pathname: '/',
});
export const usePathname = () => '/';
export const useSearchParams = () => new URLSearchParams();
