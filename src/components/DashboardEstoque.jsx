const cores = [
  "#2563eb",
  "#16a34a",
  "#dc2626",
  "#f59e0b",
  "#7c3aed",
  "#0f766e",
  "#ea580c",
  "#db2777",
  "#4f46e5",
  "#65a30d",
];

export default function DashboardEstoque({ produtos, styles }) {
  const produtosAgrupados = produtos.reduce((acc, produto) => {
    const categoria = produto.categoria || "Sem categoria";

    if (!acc[categoria]) {
      acc[categoria] = [];
    }

    acc[categoria].push(produto);
    return acc;
  }, {});

  const maiorQuantidade = produtos.length
    ? Math.max(...produtos.map((produto) => produto.quantidade))
    : 0;

  if (produtos.length === 0) {
    return (
      <p style={styles.emptyText}>
        Cadastre produtos para visualizar o gráfico do dashboard.
      </p>
    );
  }

  return (
    <div style={styles.chartContainer}>
      {Object.entries(produtosAgrupados).map(([categoria, listaProdutos]) => (
        <div key={categoria} style={styles.categoryGroup}>
          <h3 style={styles.categoryTitle}>{categoria}</h3>

          {listaProdutos.map((produto, index) => {
            const largura =
              maiorQuantidade > 0
                ? (produto.quantidade / maiorQuantidade) * 100
                : 0;

            return (
              <div key={produto.id} style={styles.chartItem}>
                <div style={styles.chartHeader}>
                  <span style={styles.chartLabel}>{produto.nome}</span>
                  <span style={styles.chartValue}>
                    {produto.quantidade} unidades
                  </span>
                </div>

                <div style={styles.chartBarBackground}>
                  <div
                    style={{
                      height: "100%",
                      width: `${largura}%`,
                      backgroundColor: cores[index % cores.length],
                      borderRadius: "999px",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}