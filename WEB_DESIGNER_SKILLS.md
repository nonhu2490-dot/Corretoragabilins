# WEB_DESIGNER_SKILLS.md — Diretrizes de Design, Motion & Experiência 3D

## 1. Identidade & Arquitetura Visual
- **Direção Editorial Imobiliária**: Composição inspirada em estúdios de arquitetura contemporânea, com respiro negativo, contraste medido em imagens (`from-black/80 via-black/40 to-transparent`), divisórias sutis (`1px hairline`) e hierarquia tipográfica clara (`Cormorant Garamond` / `Plus Jakarta Sans` + `DM Sans` + `JetBrains Mono` tabular).
- **Zero-Pill Discipline**: Metadados estáticos (metragem, quartos, vagas, status de obra) são apresentados em tipografia limpa separada por `·`, sem cápsulas ou badges empilhados sobre cartões.
- **Sistema de Temas Dinâmico**: 5 presets profissionais (`Moderno Acessível`, `Minimalista Premium`, `Lançamento Contemporâneo`, `Confiança e Realização`, `Editorial Imobiliário`) controlados via variáveis CSS diretamente pelo painel administrativo.

## 2. Motor de Animações & Coreografias
- **Lenis Smooth Scroll**: Rolagem fluida sincronizada com `GSAP ScrollTrigger` na página pública, respeitando integralmente `prefers-reduced-motion`.
- **GSAP + ScrollTrigger**:
  - Banner principal com zoom progressivo sutil, entrada cinematográfica do título e parallax discreto na fotografia de fachada.
  - Seções com revelação progressiva em sequência (`opacity`, `transform`) sem bloquear o acesso imediato ao conteúdo no DOM.
- **Motion (Framer Motion)**: Microinterações rápidas ($\le 200\text{ms}$), transições de galeria em tela cheia e modais do Tour Virtual.

## 3. Experiência 3D & Visita Virtual (`threejs`)
- **Three.js PBR Spatial Viewer**: Cena arquitetônica procedural em 3D com `RoomEnvironment`, iluminação quente/fria equilibrada, sombras suaves (`PCFSoftShadowMap`), `OrbitControls` com amortecimento exponencial e dock inferior recolhível para visualização sem obstruções.
- **Visita Guiada Cinematográfica (AI Storyboard + Exportação WebM)**: Reproduz automaticamente as fotos do lançamento com movimentos de câmera suaves, legendas e narração geradas por IA, permitindo gravar e baixar o vídeo da apresentação diretamente pelo navegador.
- **Ambientes Interativos**: Navegação por cômodo classificado pela inteligência artificial (`Fachada`, `Living`, `Dormitório`, `Lazer`, `Planta`).
