// ============================================================
//  FumiÚnico – Envío AJAX del formulario de cotización
//  Pega este código en tu app.js (reemplaza el bloque del sendBtn)
// ============================================================

document.getElementById('sendBtn').addEventListener('click', async () => {
  const nombre   = document.getElementById('nameInput').value.trim();
  const telefono = document.getElementById('phoneInput').value.trim();
  const servicio = document.getElementById('serviceInput').value;
  const mensaje  = document.getElementById('msgInput').value.trim();

  // Validación básica en cliente
  if (!nombre || !telefono || !servicio) {
    alert('Por favor completa los campos obligatorios.');
    return;
  }

  const btn = document.getElementById('sendBtn');
  btn.disabled = true;
  btn.textContent = 'Enviando…';

  try {
    const body = new URLSearchParams({ nombre, telefono, servicio, mensaje });

    const res  = await fetch('guardar_cotizacion.php', {
      method : 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });

    const data = await res.json();

    if (data.ok) {
      // También abre WhatsApp (comportamiento original)
      const numero = '573000000000'; // ← cambia por el número real
      const texto  = encodeURIComponent(
        `Hola FumiÚnico, soy *${nombre}*.\n` +
        `📱 Teléfono: ${telefono}\n` +
        `🔧 Servicio: ${servicio}\n` +
        (mensaje ? `💬 Mensaje: ${mensaje}` : '')
      );
      window.open(`https://wa.me/${numero}?text=${texto}`, '_blank');

      // Limpiar formulario
      document.getElementById('nameInput').value    = '';
      document.getElementById('phoneInput').value   = '';
      document.getElementById('serviceInput').value = '';
      document.getElementById('msgInput').value     = '';

      alert(data.mensaje);
    } else {
      alert((data.errores || [data.error]).join('\n'));
    }
  } catch (err) {
    console.error(err);
    alert('Error al enviar. Intenta de nuevo o escríbenos por WhatsApp.');
  } finally {
    btn.disabled    = false;
    btn.textContent = 'Enviar por WhatsApp 💬';
  }
});
