import PageHeader from '../../../components/ui/PageHeader';
import ReadOnlyNotice from '../../../components/ui/ReadOnlyNotice';
import { useAuth } from '../../auth/hooks/useAuth';
import PosForm from '../components/PosForm';

export default function SalesPage() {
  const { can } = useAuth();
  const puedeVender = can('ventas:crear');
  return (
    <>
      <PageHeader title="Punto de venta" subtitle="Venta de pago inmediato a consumidor final" />
      {puedeVender ? <PosForm /> : <ReadOnlyNotice />}
    </>
  );
}
