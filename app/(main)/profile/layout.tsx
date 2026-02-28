import { routes } from '@/config/routes';
import { redirect } from 'next/navigation';

const layout = () => {
  redirect(routes.home);
};
export default layout;
