Status: histórico
Data: 03/12/2026

# Auditoria local das relações do grafo

O recorte corresponde aos 2.433 IDs pendentes após a primeira triagem de 100 relações, reconstruídos do grafo versionado. O conjunto inclui relações geradas por IA e relações com justificativa atribuída a conferência de IA. As 4.761 associações sintéticas com justificativa genérica foram analisadas como lote separado.

O modelo usado foi o Gemma 2 9B Instruct no Ollama local. A auditoria leu os dois verbetes, o rótulo e o contexto da relação e a nota e o localizador da evidência anexada. Resultados RAG foram reaproveitados apenas quando a relação coincidia integralmente com o registro do recorte e havia um veredito sem erro. A triagem classifica o apoio disponível no acervo. Ela não equivale a revisão historiográfica humana.

Os casos José Sarney–Judeus e Geraldo Alckmin–Holocausto encaminhavam respectivamente a evidências sobre a Segunda Guerra Mundial e sobre as Forças Armadas dos Estados Unidos. As fontes anexadas não sustentavam os vínculos exibidos. As duas relações pertenciam ao lote sintético retirado.

As entidades continuam no acervo quando a retirada de uma ligação as deixa isoladas. As exceções são registradas nominalmente na checagem de invariantes e deixam de ser exceções quando ganham ligação documentada.

## Resultado

A auditoria concluiu 2.433 de 2.433 avaliações com Gemma 2 9B local. Foram 1.693 avaliações de evidência anexada e 740 vereditos reaproveitados da auditoria RAG. O modelo marcou 1.776 vínculos como sustentados, 507 com evidência insuficiente e 150 contraditos.

Das 9.100 relações originais, o acervo conservou 3.674 após retirar 4.761 associações genéricas, 8 decisões desfavoráveis da triagem inicial e 657 decisões desfavoráveis da rodada completa. Os 1.510 verbetes foram preservados. 68 verbetes ficaram sem ligação documentada e seguem disponíveis no acervo.

A comparação de gestos está no [relatório de desempenho](GESTOS-GRAFO-MAPA-2026-12-03.md).
