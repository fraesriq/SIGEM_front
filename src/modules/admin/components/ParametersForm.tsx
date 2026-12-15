import {useState} from 'react';
import {Alert,Button,Card,Form,Spinner} from 'react-bootstrap';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {useToast} from '../../../context/ToastContext';
import {getErrorMessage} from '../../../services/api';
import {useAuth} from '../../auth/hooks/useAuth';
import {adminService} from '../services/admin.service';
import type {ConfiguracionNegocio} from '../types/admin.types';

const textos=[
  ['razonSocial','Razón social',150],['nombreFantasia','Nombre de fantasía',150],['direccion','Dirección',200]
] as const;
function Ficha({actual}:{actual:ConfiguracionNegocio}){
  const [form,setForm]=useState(actual),[dias,setDias]=useState(String(actual.diasAlertaVencimiento));
  const {can,user}=useAuth(),toast=useToast(),qc=useQueryClient();
  const editable=user?.rol==='ADMIN' && can('parametros:editar');
  const guardar=useMutation({mutationFn:adminService.guardarConfiguracion,onSuccess:async (nuevo)=>{
    qc.setQueryData(['configuracion-negocio'],nuevo);
    toast('Configuración guardada.');
    await Promise.all(['configuracion-negocio','alerts','bitacora','parametros'].map(k=>qc.invalidateQueries({queryKey:[k]})));
  }});
  return <Card className="shadow-sm" style={{maxWidth:560}}><Card.Body><Form onSubmit={e=>{
    e.preventDefault();if(editable && !guardar.isPending) guardar.mutate({...form,diasAlertaVencimiento:Number(dias)});
  }}><fieldset disabled={!editable || guardar.isPending}><legend className="h5">Datos básicos del negocio</legend>
    {textos.map(([k,label,max])=><Form.Group key={k} className="mb-3" controlId={`negocio-${k}`}><Form.Label>{label}</Form.Label>
      <Form.Control value={form[k]} maxLength={max} required={k==='razonSocial'} onChange={e=>setForm({...form,[k]:e.target.value})}/></Form.Group>)}
    <Form.Group className="mb-3" controlId="negocio-dias"><Form.Label>Días de aviso de vencimiento</Form.Label>
      <Form.Control type="number" min={0} max={365} step={1} required value={dias} onChange={e=>setDias(e.target.value)}/>
      <Form.Text>Con 0 días se muestran los lotes que vencen hoy y los ya vencidos con existencias.</Form.Text></Form.Group>
    {editable && <Button type="submit">{guardar.isPending?'Guardando…':'Guardar configuración'}</Button>}
    </fieldset>{guardar.error && <Alert variant="danger" className="mt-2">{getErrorMessage(guardar.error)}</Alert>}</Form></Card.Body></Card>;
}
export default function ParametersForm(){
  const {data,isLoading,error}=useQuery({queryKey:['configuracion-negocio'],queryFn:adminService.getConfiguracion});
  if(isLoading) return <Spinner animation="border" role="status"/>;
  if(error || !data) return <Alert variant="danger">{getErrorMessage(error)}</Alert>;
  return <Ficha key={JSON.stringify(data)} actual={data}/>;
}
