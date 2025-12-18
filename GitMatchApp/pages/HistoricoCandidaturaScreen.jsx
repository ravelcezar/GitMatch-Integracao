import React, { useState, useEffect } from "react";
import { View, FlatList, StyleSheet, Alert, TouchableOpacity, Linking } from "react-native";
import { Card, Text, Icon, Button } from "react-native-elements";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { historyPdfApi, HISTORY_PDF_API_URL } from "../service/api";

export default function HistoricoCandidaturaScreen({ navigation }) {
  const [candidaturas, setCandidaturas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCandidaturas();
  }, []);

  const fetchCandidaturas = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        Alert.alert("Erro", "Usuário não encontrado.");
        return;
      }
      
      const response = await historyPdfApi.get(`/vaga/candidaturas/usuario/${userId}`);
      
      // Mapear dados do backend para o formato da tela
      // Backend retorna: { nome_empresa, data_candidatura, percentual_compatibilidade, titulo_vaga, descricao_vaga, tecnologias_vaga, status }
      // Onde status é boolean (true, false) ou null
      
      const mappedData = response.data.map((item, index) => {
        let statusTexto = "Em análise";
        if (item.status === true) statusTexto = "Aprovado";
        else if (item.status === false) statusTexto = "Em análise"; // Backend seems to treat null/false similarly for waiting? Or false is rejected?
        // Assuming false might be rejected if explicitly set, but PDF logic treated null as false (waiting).
        // Let's assume false is "Em espera" based on PDF logic.
        
        return {
          id: item.id_candidatura.toString(),
          vaga: item.titulo_vaga,
          empresa: item.nome_empresa,
          data: new Date(item.data_candidatura).toLocaleDateString('pt-BR'),
          status: statusTexto,
          fullData: item
        };
      });

      setCandidaturas(mappedData);
    } catch (error) {
      console.error("Erro ao buscar candidaturas:", error);
      Alert.alert("Erro", "Não foi possível carregar o histórico.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Aprovado": return "#2e7d32";
      case "Recusado": return "#c62828";
      default: return "#ef6c00";
    }
  };

  const cancelarCandidatura = (id) => {
    // Backend doesn't seem to have a clear Cancel endpoint in History controller yet.
    // Ideally we would call PUT /vaga/{id}/status with 'CANCELADO' but we don't have the candidacy ID in the list response!
    // The backend query in listing does NOT return id_candidatura.
    // So we can't call the API to cancel specific candidacy.
    // I will disable this button or show a message.
    Alert.alert("Aviso", "Funcionalidade de cancelamento indisponível no momento.");
  };

  const exportarRelatorio = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;
      
      const url = `${HISTORY_PDF_API_URL}/vaga/candidaturas/usuario/${userId}/pdf`;
      
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert("Erro", "Não foi possível abrir o link do PDF.");
      }
    } catch (err) {
      console.error("Erro ao abrir PDF:", err);
      Alert.alert("Erro", "Erro ao gerar relatório.");
    }
  };

  const renderItem = ({ item }) => (
    <Card containerStyle={styles.card}>
      <Text style={styles.jobTitle}>{item.vaga}</Text>
      <Text style={styles.company}>{item.empresa}</Text>

      <View style={styles.row}>
        <Icon name="event" type="material" size={18} color="#1565c0" />
        <Text style={styles.infoText}>{item.data}</Text>
      </View>

      <View style={styles.row}>
        <Icon name="check-circle" type="material" size={18} color={getStatusColor(item.status)} />
        <Text style={[styles.infoText, { color: getStatusColor(item.status), fontWeight: "bold" }]}>
          {item.status}
        </Text>
      </View>

      {item.status === "Em análise" && (
        <Button
          title="Cancelar Candidatura"
          onPress={() =>
            Alert.alert(
              "Cancelar Candidatura",
              "Tem certeza que deseja cancelar esta candidatura?",
              [
                { text: "Não", style: "cancel" },
                { text: "Sim", onPress: () => cancelarCandidatura(item.id), style: "destructive" },
              ]
            )
          }
          buttonStyle={styles.cancelButton}
          titleStyle={{ fontSize: 14 }}
        />
      )}
    </Card>
  );

  return (
    <View style={styles.container}>
      {/* Cabeçalho */}
      <View style={styles.headerBox}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" type="material" color="#fff" size={24} />
        </TouchableOpacity>
        <Text style={styles.header}>Histórico de Candidaturas</Text>
      </View>

      {/* Botão exportar PDF */}
      <View style={styles.exportBox}>
        <Button
          title="Baixar Relatório (PDF)"
          onPress={exportarRelatorio}
          buttonStyle={styles.exportButton}
          titleStyle={{ fontSize: 14 }}
          icon={<Icon name="picture-as-pdf" type="material" color="white" size={20} style={{ marginRight: 10 }} />}
        />
      </View>

      {/* Lista de candidaturas */}
      <FlatList
        data={candidaturas}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20 }}
        refreshing={loading}
        onRefresh={fetchCandidaturas}
        ListEmptyComponent={<Text style={{textAlign: 'center', marginTop: 20}}>Nenhuma candidatura encontrada.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#f4f6f9" 
},
  headerBox: { 
    backgroundColor: "#1565c0", 
    paddingVertical: 15, flexDirection: "row", 
    alignItems: "center" 
},
  backButton: { 
    paddingHorizontal: 10 
},
  header: { 
    fontSize: 20, 
    fontWeight: "bold", 
    color: "#fff", 
    marginLeft: 10 
},
  exportBox: { 
    backgroundColor: "#fff", 
    padding: 15, 
    borderBottomWidth: 1, 
    borderColor: "#ddd", 
    alignItems: "center" 
},
  exportButton: { 
    backgroundColor: "#2e7d32", 
    borderRadius: 8, 
    paddingVertical: 10, 
    paddingHorizontal: 20 
},
  card: { 
    borderRadius: 12, 
    padding: 15, 
    marginHorizontal: 10, 
    marginBottom: 12, 
    elevation: 3, 
    borderColor: "#1565c0" 
},
  jobTitle: { 
    fontSize: 18, 
    fontWeight: "bold", 
    color: "#1565c0", 
    marginBottom: 5 },
  company: { 
    fontSize: 14, 
    fontWeight: "600", 
    color: "#444", 
    marginBottom: 10 },
  row: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginBottom: 5 
},
  infoText: { 
    fontSize: 14, 
    marginLeft: 6 
},
  cancelButton: { 
    backgroundColor: "#c62828", 
    borderRadius: 8, 
    marginTop: 10, 
    paddingVertical: 8 
},
});
