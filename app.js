import { db, auth } from './firebase-config.js';
import { collection, query, where, getDocs, addDoc, doc, getDoc, updateDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.13.1/firebase-firestore.js";

// --- Clientes ---
export async function getOrCreateCliente(nombre, telefono, cedula){
    const clientesRef = collection(db,'clientes');
    const q = query(clientesRef, where('cedula','==',cedula));
    const snap = await getDocs(q);
    if(!snap.empty){
        // cliente existe
        return { id: snap.docs[0].id, ...snap.docs[0].data() };
    } else {
        // crear cliente
        const clienteRef = await addDoc(clientesRef,{ nombre, telefono, cedula, fechaRegistro: new Date() });
        return { id: clienteRef.id, nombre, telefono, cedula };
    }
}

// --- Préstamos ---
export async function crearPrestamo(nombre, telefono, cedula, montoPrincipal, tasaInteres, plazoDias){
    const cliente = await getOrCreateCliente(nombre, telefono, cedula);
    const prestamosRef = collection(db,'prestamos');
    const q = query(prestamosRef, where('clienteId','==',cliente.id), where('estado','==','activo'));
    const snap = await getDocs(q);

    if(snap.empty){
        // Crear préstamo nuevo
        const saldoActual = montoPrincipal * (1 + tasaInteres/100);
        const prestamoRef = await addDoc(prestamosRef,{
            clienteId: cliente.id,
            montoPrincipal,
            tasaInteres,
            plazoDias,
            saldoActual,
            estado: 'activo',
            fechaInicio: new Date()
        });
        return { prestamoId: prestamoRef.id, cliente };
    } else {
        // Sumar monto a préstamo existente
        const docu = snap.docs[0];
        const prestamoRef = doc(db,'prestamos',docu.id);
        const p = docu.data();
        const nuevoMontoPrincipal = p.montoPrincipal + montoPrincipal;
        const nuevoSaldo = p.saldoActual + montoPrincipal * (1 + tasaInteres/100);
        await updateDoc(prestamoRef,{ montoPrincipal: nuevoMontoPrincipal, saldoActual: nuevoSaldo });
        return { prestamoId: docu.id, cliente };
    }
}

// --- Registrar Abono ---
export async function registrarAbono(prestamoId, monto){
    const prestamoRef = doc(db,'prestamos',prestamoId);
    const prestamoSnap = await getDoc(prestamoRef);
    if(!prestamoSnap.exists()) throw new Error("Préstamo no existe");
    let saldoActual = prestamoSnap.data().saldoActual - monto;
    if(saldoActual < 0) saldoActual = 0;
    await updateDoc(prestamoRef, { saldoActual, estado: saldoActual===0?'saldado':'activo' });
    await addDoc(collection(db,'abonos'),{
        prestamoId,
        montoAbonado: monto,
        fechaAbono: new Date(),
        recaudadorId: auth.currentUser.uid
    });
}

// --- Consultas ---
export async function listarPrestamos(){
    const snap = await getDocs(collection(db,'prestamos'));
    const prestamos = [];
    for(const docu of snap.docs){
        const p = docu.data();
        const clienteSnap = await getDoc(doc(db,'clientes',p.clienteId));
        prestamos.push({ id: docu.id, ...p, nombreCliente: clienteSnap.exists()?clienteSnap.data().nombre:'Desconocido' });
    }
    return prestamos;
}

export async function listarAbonos(){
    const snap = await getDocs(collection(db,'abonos'));
    const abonos = [];
    for(const docu of snap.docs){
        const a = docu.data();
        abonos.push({ id: docu.id, ...a });
    }
    return abonos;
}
