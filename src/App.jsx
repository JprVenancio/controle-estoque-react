import { useEffect, useMemo, useState } from "react";
import FormularioProduto from "./components/FormularioProduto";
import TabelaProdutos from "./components/TabelaProdutos";
import DashboardEstoque from "./components/DashboardEstoque";

export default function App() {
  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState("");
  const [quantidade, setQuantidade] = useState("");
  const [preco, setPreco] = useState("");
  const [busca, setBusca] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [ordenacao, setOrdenacao] = useState("nome");
  const [filtroCategoria, setFiltroCategoria] = useState("todas");
  const [mostrarDashboard, setMostrarDashboard] = useState(false);
  const [tema, setTema] = useState(() => {
    const temaSalvo = localStorage.getItem("tema");
    return temaSalvo || "dark";
  });

  const [modalConfirmacao, setModalConfirmacao] = useState({
    aberto: false,
    titulo: "",
    mensagem: "",
    acaoConfirmar: null,
  });

  const [produtos, setProdutos] = useState(() => {
    const dadosSalvos = localStorage.getItem("produtos");
    return dadosSalvos ? JSON.parse(dadosSalvos) : [];
  });

  useEffect(() => {
    localStorage.setItem("tema", tema);
  }, [tema]);

  useEffect(() => {
    setProdutos((prev) => {
      if (!Array.isArray(prev)) return [];

      let proximoCodigo = 1;
      let alterou = false;

      const numerosExistentes = prev
        .map((produto) => {
          if (!produto.codigo) return null;
          const numero = Number(String(produto.codigo).replace("PRD-", ""));
          return Number.isNaN(numero) ? null : numero;
        })
        .filter((numero) => numero !== null);

      if (numerosExistentes.length > 0) {
        proximoCodigo = Math.max(...numerosExistentes) + 1;
      }

      const produtosCorrigidos = prev.map((produto) => {
        if (produto.codigo) return produto;

        alterou = true;

        const codigoGerado = `PRD-${String(proximoCodigo).padStart(3, "0")}`;
        proximoCodigo += 1;

        return {
          ...produto,
          codigo: codigoGerado,
        };
      });

      return alterou ? produtosCorrigidos : prev;
    });
  }, []);

  useEffect(() => {
    localStorage.setItem("produtos", JSON.stringify(produtos));
  }, [produtos]);

  function alternarTema() {
    setTema((prev) => (prev === "dark" ? "light" : "dark"));
  }

  function abrirModalConfirmacao({ titulo, mensagem, onConfirm }) {
    setModalConfirmacao({
      aberto: true,
      titulo,
      mensagem,
      acaoConfirmar: onConfirm,
    });
  }

  function fecharModalConfirmacao() {
    setModalConfirmacao({
      aberto: false,
      titulo: "",
      mensagem: "",
      acaoConfirmar: null,
    });
  }

  function confirmarAcaoModal() {
    if (modalConfirmacao.acaoConfirmar) {
      modalConfirmacao.acaoConfirmar();
    }
    fecharModalConfirmacao();
  }

  function limparFormulario() {
    setNome("");
    setCategoria("");
    setQuantidade("");
    setPreco("");
    setEditandoId(null);
  }

  function gerarNovoCodigo() {
    const maiorNumero = produtos.reduce((maior, produto) => {
      if (!produto.codigo) return maior;
      const numero = Number(String(produto.codigo).replace("PRD-", ""));
      if (Number.isNaN(numero)) return maior;
      return numero > maior ? numero : maior;
    }, 0);

    return `PRD-${String(maiorNumero + 1).padStart(3, "0")}`;
  }

  function adicionarOuEditarProduto(e) {
    e.preventDefault();

    if (!nome.trim() || !categoria.trim() || !quantidade || !preco) {
      alert("Preencha todos os campos.");
      return;
    }

    const quantidadeNumero = Number(quantidade);
    const precoNumero = Number(preco);

    if (Number.isNaN(quantidadeNumero) || Number.isNaN(precoNumero)) {
      alert("Digite valores válidos.");
      return;
    }

    if (quantidadeNumero < 0 || precoNumero < 0) {
      alert("Quantidade e preço não podem ser negativos.");
      return;
    }

    const produtoAtual = produtos.find((produto) => produto.id === editandoId);

    const produtoFormatado = {
      id: editandoId ?? Date.now(),
      codigo: editandoId ? produtoAtual?.codigo || gerarNovoCodigo() : gerarNovoCodigo(),
      nome: nome.trim(),
      categoria: categoria.trim(),
      quantidade: quantidadeNumero,
      preco: precoNumero,
    };

    if (editandoId) {
      setProdutos((prev) =>
        prev.map((produto) =>
          produto.id === editandoId ? produtoFormatado : produto
        )
      );
    } else {
      setProdutos((prev) => [...prev, produtoFormatado]);
    }

    limparFormulario();
  }

  function removerProduto(id) {
    abrirModalConfirmacao({
      titulo: "Remover produto",
      mensagem: "Tem certeza que deseja remover este produto do estoque?",
      onConfirm: () => {
        setProdutos((prev) => prev.filter((produto) => produto.id !== id));

        if (editandoId === id) {
          limparFormulario();
        }
      },
    });
  }

  function editarProduto(produto) {
    setNome(produto.nome);
    setCategoria(produto.categoria);
    setQuantidade(produto.quantidade.toString());
    setPreco(produto.preco.toString());
    setEditandoId(produto.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function limparEstoque() {
    if (produtos.length === 0) {
      alert("O estoque já está vazio.");
      return;
    }

    abrirModalConfirmacao({
      titulo: "Limpar estoque",
      mensagem: "Tem certeza que deseja apagar todos os produtos do estoque?",
      onConfirm: () => {
        setProdutos([]);
        limparFormulario();
      },
    });
  }

  function exportarCSV() {
    if (produtos.length === 0) {
      alert("Não há produtos para exportar.");
      return;
    }

    const cabecalho = ["codigo", "nome", "categoria", "quantidade", "preco"];
    const linhas = produtos.map((produto) => [
      produto.codigo || "",
      produto.nome,
      produto.categoria,
      produto.quantidade,
      produto.preco,
    ]);

    const conteudo = [
      cabecalho.join(","),
      ...linhas.map((linha) =>
        linha.map((valor) => `"${String(valor).replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n");

    const blob = new Blob([conteudo], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "estoque.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  }

  const categoriasDisponiveis = useMemo(() => {
    const categoriasUnicas = [
      ...new Set(
        produtos
          .map((produto) => produto.categoria.trim())
          .filter((categoria) => categoria !== "")
      ),
    ];

    return categoriasUnicas.sort((a, b) => a.localeCompare(b));
  }, [produtos]);

  const produtosFiltrados = useMemo(() => {
    const termo = busca.toLowerCase().trim();

    const lista = produtos.filter((produto) => {
      const correspondeBusca =
        produto.nome.toLowerCase().includes(termo) ||
        produto.categoria.toLowerCase().includes(termo) ||
        (produto.codigo || "").toLowerCase().includes(termo);

      const correspondeCategoria =
        filtroCategoria === "todas" || produto.categoria === filtroCategoria;

      return correspondeBusca && correspondeCategoria;
    });

    lista.sort((a, b) => {
      if (ordenacao === "nome") return a.nome.localeCompare(b.nome);
      if (ordenacao === "preco") return a.preco - b.preco;
      if (ordenacao === "quantidade") return a.quantidade - b.quantidade;
      return 0;
    });

    return lista;
  }, [produtos, busca, ordenacao, filtroCategoria]);

  const totalItens = useMemo(() => {
    return produtos.reduce((acc, produto) => acc + produto.quantidade, 0);
  }, [produtos]);

  const valorTotalEstoque = useMemo(() => {
    return produtos.reduce(
      (acc, produto) => acc + produto.quantidade * produto.preco,
      0
    );
  }, [produtos]);

  const produtosEstoqueBaixo = useMemo(() => {
    return produtos.filter((produto) => produto.quantidade <= 5).length;
  }, [produtos]);

  const temaAtual = {
    dark: {
      pageBg: "#16171D",
      cardBg: "#ffffff",
      textPrimary: "#0f172a",
      textSecondary: "#dbeafe",
      headerText: "#ffffff",
      inputBg: "#ffffff",
      inputText: "#111827",
      border: "#000000",
      tableHeadBg: "#f1f5f9",
      tableHeadText: "#334155",
      rowText: "#1e293b",
      chartGroupBg: "#f8fbff",
      chartGroupBorder: "#dbeafe",
      chartBarBg: "#e5e7eb",
      emptyText: "#64748b",
      toggleBg: "#ffffff",
      toggleText: "#0f172a",
      modalOverlay: "rgba(0, 0, 0, 0.55)",
      modalCardBg: "#ffffff",
      modalText: "#0f172a",
      modalSubtext: "#475569",
    },
    light: {
      pageBg: "#e5e7eb",
      cardBg: "#ffffff",
      textPrimary: "#0f172a",
      textSecondary: "#334155",
      headerText: "#0f172a",
      inputBg: "#ffffff",
      inputText: "#111827",
      border: "#000000",
      tableHeadBg: "#e2e8f0",
      tableHeadText: "#334155",
      rowText: "#1e293b",
      chartGroupBg: "#eff6ff",
      chartGroupBorder: "#bfdbfe",
      chartBarBg: "#cbd5e1",
      emptyText: "#475569",
      toggleBg: "#0f172a",
      toggleText: "#ffffff",
      modalOverlay: "rgba(15, 23, 42, 0.35)",
      modalCardBg: "#ffffff",
      modalText: "#0f172a",
      modalSubtext: "#475569",
    },
  }[tema];

  const styles = {
    page: {
      minHeight: "100vh",
      backgroundColor: temaAtual.pageBg,
      padding: "40px 20px",
      fontFamily: "Arial, sans-serif",
    },
    container: {
      maxWidth: "1150px",
      margin: "0 auto",
    },
    header: {
      marginBottom: "30px",
      color: temaAtual.headerText,
    },
    headerTop: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: "16px",
      flexWrap: "wrap",
      marginBottom: "8px",
    },
    headerInfo: {
      flex: 1,
      minWidth: "260px",
      textAlign: "center",
    },
    headerActions: {
      display: "flex",
      justifyContent: "flex-end",
      minWidth: "180px",
    },
    title: {
      fontSize: "2.2rem",
      marginBottom: "10px",
      marginTop: 0,
    },
    subtitle: {
      fontSize: "1rem",
      color: temaAtual.textSecondary,
      margin: 0,
    },
    card: {
      backgroundColor: temaAtual.cardBg,
      borderRadius: "16px",
      padding: "24px",
      marginBottom: "24px",
      boxShadow: "0 10px 30px rgba(0,0,0,0.18)",
    },
    topSectionHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: "16px",
      flexWrap: "wrap",
      marginBottom: "18px",
    },
    dashboardHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: "16px",
      flexWrap: "wrap",
      marginBottom: "8px",
    },
    sectionTitle: {
      marginBottom: "18px",
      color: temaAtual.textPrimary,
    },
    form: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
      gap: "14px",
    },
    input: {
      padding: "12px",
      borderRadius: "10px",
      border: `1px solid ${temaAtual.border}`,
      backgroundColor: temaAtual.inputBg,
      fontSize: "0.95rem",
      outline: "none",
      color: temaAtual.inputText,
    },
    select: {
      padding: "12px",
      borderRadius: "10px",
      border: `1px solid ${temaAtual.border}`,
      backgroundColor: temaAtual.inputBg,
      fontSize: "0.95rem",
      outline: "none",
      color: temaAtual.inputText,
      minWidth: "200px",
    },
    button: {
      backgroundColor: "#2563eb",
      color: "#ffffff",
      border: "none",
      borderRadius: "10px",
      padding: "12px 16px",
      fontSize: "0.95rem",
      fontWeight: "bold",
      cursor: "pointer",
    },
    toggleButton: {
      backgroundColor: temaAtual.toggleBg,
      color: temaAtual.toggleText,
      border: "none",
      borderRadius: "10px",
      padding: "12px 16px",
      fontSize: "0.95rem",
      fontWeight: "bold",
      cursor: "pointer",
      whiteSpace: "nowrap",
    },
    exportButton: {
      backgroundColor: "#f97316",
      color: "#ffffff",
      border: "none",
      borderRadius: "10px",
      padding: "12px 16px",
      fontSize: "0.95rem",
      fontWeight: "bold",
      cursor: "pointer",
    },
    cancelButton: {
      backgroundColor: "#64748b",
      color: "#ffffff",
      border: "none",
      borderRadius: "10px",
      padding: "12px 16px",
      fontSize: "0.95rem",
      fontWeight: "bold",
      cursor: "pointer",
    },
    clearButton: {
      backgroundColor: "#7c2d12",
      color: "#ffffff",
      border: "none",
      borderRadius: "10px",
      padding: "12px 16px",
      fontSize: "0.95rem",
      fontWeight: "bold",
      cursor: "pointer",
    },
    statsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
      gap: "16px",
      marginBottom: "24px",
    },
    statCard: {
      backgroundColor: temaAtual.cardBg,
      borderRadius: "16px",
      padding: "20px",
      boxShadow: "0 10px 30px rgba(0,0,0,0.18)",
    },
    statLabel: {
      display: "block",
      color: "#64748b",
      marginBottom: "8px",
      fontSize: "0.95rem",
    },
    statValue: {
      fontSize: "1.5rem",
      color: temaAtual.textPrimary,
    },
    warningCard: {
      backgroundColor: "#fff7ed",
      borderRadius: "16px",
      padding: "20px",
      boxShadow: "0 10px 30px rgba(0,0,0,0.18)",
      border: "1px solid #fdba74",
    },
    warningLabel: {
      display: "block",
      color: "#9a3412",
      marginBottom: "8px",
      fontSize: "0.95rem",
    },
    warningValue: {
      fontSize: "1.5rem",
      color: "#c2410c",
    },
    chartContainer: {
      display: "flex",
      flexDirection: "column",
      gap: "22px",
      marginTop: "16px",
    },
    categoryGroup: {
      border: `1px solid ${temaAtual.chartGroupBorder}`,
      borderRadius: "14px",
      padding: "16px",
      backgroundColor: temaAtual.chartGroupBg,
    },
    categoryTitle: {
      margin: "0 0 12px 0",
      color: temaAtual.textPrimary,
      fontSize: "1.05rem",
    },
    chartItem: {
      display: "flex",
      flexDirection: "column",
      gap: "8px",
      marginBottom: "12px",
    },
    chartHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      gap: "12px",
      flexWrap: "wrap",
    },
    chartLabel: {
      fontWeight: "bold",
      color: temaAtual.textPrimary,
    },
    chartValue: {
      color: "#475569",
      fontSize: "0.95rem",
    },
    chartBarBackground: {
      width: "100%",
      height: "22px",
      backgroundColor: temaAtual.chartBarBg,
      borderRadius: "999px",
      overflow: "hidden",
      border: "1px solid #cbd5e1",
    },
    listHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: "16px",
      flexWrap: "wrap",
      marginBottom: "18px",
    },
    filtersContainer: {
      display: "flex",
      gap: "12px",
      flexWrap: "wrap",
    },
    tableWrapper: {
      overflowX: "auto",
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
    },
    th: {
      textAlign: "left",
      padding: "12px",
      backgroundColor: temaAtual.tableHeadBg,
      color: temaAtual.tableHeadText,
      fontSize: "0.95rem",
    },
    td: {
      padding: "12px",
      borderBottom: "1px solid #e2e8f0",
      color: temaAtual.rowText,
      verticalAlign: "middle",
    },
    codigoBadge: {
      display: "inline-block",
      backgroundColor: "#e2e8f0",
      color: "#0f172a",
      padding: "6px 10px",
      borderRadius: "999px",
      fontSize: "0.8rem",
      fontWeight: "bold",
    },
    lowStockRow: {
      backgroundColor: "#fff7ed",
    },
    actions: {
      display: "flex",
      gap: "8px",
      flexWrap: "wrap",
    },
    editButton: {
      backgroundColor: "#f59e0b",
      color: "#ffffff",
      border: "none",
      borderRadius: "8px",
      padding: "8px 12px",
      cursor: "pointer",
      fontWeight: "bold",
    },
    deleteButton: {
      backgroundColor: "#dc2626",
      color: "#ffffff",
      border: "none",
      borderRadius: "8px",
      padding: "8px 12px",
      cursor: "pointer",
      fontWeight: "bold",
    },
    badgeWarning: {
      display: "inline-block",
      backgroundColor: "#f97316",
      color: "#ffffff",
      padding: "6px 10px",
      borderRadius: "999px",
      fontSize: "0.8rem",
      fontWeight: "bold",
    },
    badgeSuccess: {
      display: "inline-block",
      backgroundColor: "#16a34a",
      color: "#ffffff",
      padding: "6px 10px",
      borderRadius: "999px",
      fontSize: "0.8rem",
      fontWeight: "bold",
    },
    emptyText: {
      color: temaAtual.emptyText,
      textAlign: "center",
      padding: "20px 0",
    },
    modalOverlay: {
      position: "fixed",
      inset: 0,
      backgroundColor: temaAtual.modalOverlay,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      zIndex: 9999,
    },
    modalCard: {
      width: "100%",
      maxWidth: "460px",
      backgroundColor: temaAtual.modalCardBg,
      borderRadius: "18px",
      padding: "24px",
      boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
    },
    modalTitle: {
      margin: "0 0 10px 0",
      color: temaAtual.modalText,
      fontSize: "1.35rem",
    },
    modalText: {
      margin: 0,
      color: temaAtual.modalSubtext,
      lineHeight: 1.5,
    },
    modalActions: {
      display: "flex",
      justifyContent: "flex-end",
      gap: "12px",
      flexWrap: "wrap",
      marginTop: "24px",
    },
    modalCancelButton: {
      backgroundColor: "#64748b",
      color: "#ffffff",
      border: "none",
      borderRadius: "10px",
      padding: "12px 16px",
      fontSize: "0.95rem",
      fontWeight: "bold",
      cursor: "pointer",
    },
    modalConfirmButton: {
      backgroundColor: "#dc2626",
      color: "#ffffff",
      border: "none",
      borderRadius: "10px",
      padding: "12px 16px",
      fontSize: "0.95rem",
      fontWeight: "bold",
      cursor: "pointer",
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <div style={styles.headerTop}>
            <div style={styles.headerInfo}>
              <h1 style={styles.title}>Sistema de Controle de Estoque</h1>
              <p style={styles.subtitle}>Criado por Mim - João Pedro</p>
            </div>

            <div style={styles.headerActions}>
              <button onClick={alternarTema} style={styles.toggleButton}>
                {tema === "dark" ? "Modo claro" : "Modo escuro"}
              </button>
            </div>
          </div>
        </header>

        <FormularioProduto
          nome={nome}
          setNome={setNome}
          categoria={categoria}
          setCategoria={setCategoria}
          quantidade={quantidade}
          setQuantidade={setQuantidade}
          preco={preco}
          setPreco={setPreco}
          editandoId={editandoId}
          adicionarOuEditarProduto={adicionarOuEditarProduto}
          limparFormulario={limparFormulario}
          limparEstoque={limparEstoque}
          styles={styles}
        />

        <section style={styles.statsGrid}>
          <div style={styles.statCard}>
            <span style={styles.statLabel}>Produtos cadastrados</span>
            <strong style={styles.statValue}>{produtos.length}</strong>
          </div>

          <div style={styles.statCard}>
            <span style={styles.statLabel}>Quantidade total</span>
            <strong style={styles.statValue}>{totalItens}</strong>
          </div>

          <div style={styles.statCard}>
            <span style={styles.statLabel}>Valor total em estoque</span>
            <strong style={styles.statValue}>
              R$ {valorTotalEstoque.toFixed(2)}
            </strong>
          </div>

          <div style={styles.warningCard}>
            <span style={styles.warningLabel}>Produtos com estoque baixo</span>
            <strong style={styles.warningValue}>{produtosEstoqueBaixo}</strong>
          </div>
        </section>

        <TabelaProdutos
          produtosFiltrados={produtosFiltrados}
          busca={busca}
          setBusca={setBusca}
          ordenacao={ordenacao}
          setOrdenacao={setOrdenacao}
          filtroCategoria={filtroCategoria}
          setFiltroCategoria={setFiltroCategoria}
          categoriasDisponiveis={categoriasDisponiveis}
          editarProduto={editarProduto}
          removerProduto={removerProduto}
          exportarCSV={exportarCSV}
          styles={styles}
        />

        <section style={styles.card}>
          <div style={styles.dashboardHeader}>
            <h2 style={{ ...styles.sectionTitle, marginBottom: 0 }}>
              Dashboard
            </h2>
            <button
              onClick={() => setMostrarDashboard((prev) => !prev)}
              style={styles.toggleButton}
            >
              {mostrarDashboard ? "Esconder dashboard" : "Mostrar dashboard"}
            </button>
          </div>

          {mostrarDashboard && (
            <DashboardEstoque produtos={produtos} styles={styles} />
          )}
        </section>
      </div>

      {modalConfirmacao.aberto && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <h3 style={styles.modalTitle}>{modalConfirmacao.titulo}</h3>
            <p style={styles.modalText}>{modalConfirmacao.mensagem}</p>

            <div style={styles.modalActions}>
              <button
                onClick={fecharModalConfirmacao}
                style={styles.modalCancelButton}
              >
                Cancelar
              </button>

              <button
                onClick={confirmarAcaoModal}
                style={styles.modalConfirmButton}
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}