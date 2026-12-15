import { Tab, Tabs } from 'react-bootstrap';
import PageHeader from '../../../components/ui/PageHeader';
import PayablesTable from '../components/PayablesTable';
import PurchaseOrders from '../components/PurchaseOrders';
import DirectPurchases from '../components/DirectPurchases';
import SuppliersTable from '../components/SuppliersTable';

export default function PurchasesPage() {
  return (
    <>
      <PageHeader title="Compras y proveedores" subtitle="Ingreso de mercadería, proveedores y estado de pago" />
      <Tabs defaultActiveKey="compras" className="mb-3">
        <Tab eventKey="compras" title="Compra directa"><DirectPurchases /></Tab>
        <Tab eventKey="proveedores" title="Proveedores"><SuppliersTable /></Tab>
        <Tab eventKey="ordenes" title="Órdenes históricas"><PurchaseOrders /></Tab>
        <Tab eventKey="pagar" title="Por pagar"><PayablesTable /></Tab>
      </Tabs>
    </>
  );
}
