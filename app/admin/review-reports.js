import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { collection, query, where, onSnapshot, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db, auth } from "../../src/services/firebase";
import { useRouter } from "expo-router";

export default function ReviewReports() {
  const router = useRouter();
  const [reports, setReports] = useState([]);

  const isAdmin = auth.currentUser?.email === "admin@tudominio.com";
  if (!isAdmin) return <Text>No tienes permisos</Text>;

  useEffect(() => {
    const q = query(collection(db, "reports"), where("status", "==", "pending"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setReports(list);
    });

    return unsubscribe;
  }, []);

  const approveReport = async (id) => {
    await updateDoc(doc(db, "reports", id), { status: "approved" });
    Alert.alert("✅ Reporte aprobado");
  };

  const rejectReport = async (id) => {
    Alert.alert(
      "Rechazar reporte",
      "¿Estás seguro?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sí, rechazar",
          style: "destructive",
          onPress: async () => {
            await deleteDoc(doc(db, "reports", id));
            Alert.alert("❌ Reporte eliminado");
          },
        },
      ]
    );
  };

  if (!reports) return <ActivityIndicator style={{ flex: 1 }} />;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📋 Reportes pendientes</Text>

      <FlatList
        data={reports}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.desc}>{item.description}</Text>
            <Text style={styles.sub}>Lat: {item.latitude} — Lng: {item.longitude}</Text>

            {item.imageUrl && (
              <Image source={{ uri: item.imageUrl }} style={styles.img} />
            )}

            <View style={styles.row}>
              <TouchableOpacity style={styles.btnSuccess} onPress={() => approveReport(item.id)}>
                <Text style={styles.btnTxt}>✅ Aprobar</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.btnDanger} onPress={() => rejectReport(item.id)}>
                <Text style={styles.btnTxt}>❌ Rechazar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Text style={styles.backTxt}>⬅ Volver</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 10 },
  title: { fontSize: 22, fontWeight: "bold", marginBottom: 10 },
  card: { backgroundColor: "#f9f9f9", padding: 12, borderRadius: 8, marginVertical: 8, elevation: 2 },
  desc: { fontSize: 15, fontWeight: "bold" },
  sub: { fontSize: 13, color: "#555", marginTop: 4 },
  img: { width: "100%", height: 120, borderRadius: 6, marginTop: 6 },
  row: { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
  btnSuccess: { backgroundColor: "green", padding: 10, borderRadius: 6, flex: 1, marginRight: 6 },
  btnDanger: { backgroundColor: "red", padding: 10, borderRadius: 6, flex: 1, marginLeft: 6 },
  btnTxt: { textAlign: "center", color: "#fff", fontWeight: "bold" },
  backBtn: { marginTop: 15, padding: 12, borderWidth: 1, borderColor: "#007AFF", borderRadius: 6 },
  backTxt: { textAlign: "center", color: "#007AFF", fontSize: 16 }
});
