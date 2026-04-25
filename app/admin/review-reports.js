import React, { useEffect, useState } from "react";
import {
  View, Text, StyleSheet, FlatList, Image,
  TouchableOpacity, Alert, ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";

// ✅ Solo estos imports de lógica
import { cierreService, authService } from "../../src/di/container";

export default function ReviewReports() {
  const router                      = useRouter();
  const [reportes,  setReportes]    = useState([]);
  const [usuario,   setUsuario]     = useState(null);
  const [loading,   setLoading]     = useState(true);

  // ── Cargar usuario y verificar rol ───────────────────────
  // Antes: const isAdmin = auth.currentUser?.email === "admin@tudominio.com"
  // Ahora: objeto Usuario con método esAdmin()
  useEffect(() => {
    const unsub = authService.escucharCambiosDeAuth((u) => {
      setUsuario(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  // ── Escuchar reportes pendientes en tiempo real ───────────
  // Antes: onSnapshot(query(collection(db,"reports"), where("status","==","pending")))
  // Ahora: cierreService.obtenerCierresPendientes()
  // Nota: pendientes no necesita tiempo real, carga una vez al entrar
  useEffect(() => {
    const fetchPendientes = async () => {
      try {
        const data = await cierreService.obtenerCierresPendientes();
        setReportes(data);
      } catch (error) {
        Alert.alert("Error", error.message);
      }
    };
    fetchPendientes();
  }, []);

  // ── Aprobar reporte ───────────────────────────────────────
  // Antes: updateDoc(doc(db, "reports", id), { status: "approved" })
  // Ahora: cierreService.aprobarCierre(id)
  const aprobarReporte = async (id) => {
    try {
      await cierreService.aprobarCierre(id);
      // Quita el aprobado de la lista local sin recargar
      setReportes((prev) => prev.filter((r) => r.id !== id));
      Alert.alert("✅ Reporte aprobado");
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  // ── Rechazar reporte ──────────────────────────────────────
  // Antes: deleteDoc(doc(db, "reports", id))
  // Ahora: cierreService.rechazarCierre(id)
  const rechazarReporte = (id) => {
    Alert.alert(
      "Rechazar reporte",
      "¿Estás seguro?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sí, rechazar",
          style: "destructive",
          onPress: async () => {
            try {
              await cierreService.rechazarCierre(id);
              setReportes((prev) => prev.filter((r) => r.id !== id));
              Alert.alert("❌ Reporte eliminado");
            } catch (error) {
              Alert.alert("Error", error.message);
            }
          },
        },
      ]
    );
  };

  // ── Guards ────────────────────────────────────────────────
  if (loading) return <ActivityIndicator style={{ flex: 1 }} />;

  // Antes: if (!isAdmin) return <Text>No tienes permisos</Text>
  // Ahora: método del modelo Usuario
  if (!usuario?.esAdmin()) {
    return (
      <View style={styles.centrado}>
        <Text style={styles.sinPermiso}>🚫 No tienes permisos de administrador</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📋 Reportes pendientes</Text>

      {reportes.length === 0 ? (
        <View style={styles.centrado}>
          <Text style={{ color: "#888" }}>No hay reportes pendientes</Text>
        </View>
      ) : (
        <FlatList
          data={reportes}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>

              <Text style={styles.desc}>{item.descripcion}</Text>
              <Text style={styles.sub}>
                Lat: {item.latitude} — Lng: {item.longitude}
              </Text>

              {/* Antes: item.imageUrl directo del doc de Firestore */}
              {/* Ahora: item.imageUrl del modelo Cierre             */}
              {item.imageUrl && (
                <Image source={{ uri: item.imageUrl }} style={styles.img} />
              )}

              {/* Fecha formateada del modelo */}
              <Text style={styles.sub}>{item.fechaFormateada}</Text>

              <View style={styles.row}>
                <TouchableOpacity
                  style={styles.btnSuccess}
                  onPress={() => aprobarReporte(item.id)}
                >
                  <Text style={styles.btnTxt}>✅ Aprobar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btnDanger}
                  onPress={() => rechazarReporte(item.id)}
                >
                  <Text style={styles.btnTxt}>❌ Rechazar</Text>
                </TouchableOpacity>
              </View>

            </View>
          )}
        />
      )}

      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Text style={styles.backTxt}>⬅ Volver</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: "#fff", padding: 10 },
  centrado:   { flex: 1, justifyContent: "center", alignItems: "center" },
  sinPermiso: { fontSize: 16, color: "#FF3B30", textAlign: "center" },
  title:      { fontSize: 22, fontWeight: "bold", marginBottom: 10 },
  card:       { backgroundColor: "#f9f9f9", padding: 12, borderRadius: 8, marginVertical: 8, elevation: 2 },
  desc:       { fontSize: 15, fontWeight: "bold" },
  sub:        { fontSize: 13, color: "#555", marginTop: 4 },
  img:        { width: "100%", height: 120, borderRadius: 6, marginTop: 6 },
  row:        { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
  btnSuccess: { backgroundColor: "green", padding: 10, borderRadius: 6, flex: 1, marginRight: 6 },
  btnDanger:  { backgroundColor: "red", padding: 10, borderRadius: 6, flex: 1, marginLeft: 6 },
  btnTxt:     { textAlign: "center", color: "#fff", fontWeight: "bold" },
  backBtn:    { marginTop: 15, padding: 12, borderWidth: 1, borderColor: "#007AFF", borderRadius: 6 },
  backTxt:    { textAlign: "center", color: "#007AFF", fontSize: 16 },
});
