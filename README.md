# MarkItDown

> 本文档汉化自 [microsoft/markitdown](https://github.com/microsoft/markitdown)，基于上游 v0.1.10（2026-12-03），原文以英文为准。

[![PyPI](https://img.shields.io/pypi/v/markitdown.svg)](https://pypi.org/project/markitdown/)
![PyPI - Downloads](https://img.shields.io/pypi/dd/markitdown)

> [!IMPORTANT]
> MarkItDown 以当前进程的权限进行文件与网络读写。和 `open()` 或 `requests.get()` 一样，它会访问进程本身有权访问的资源。在不可信环境中使用时请清理输入，并只调用实际需要的最窄 `convert_*` 函数（例如 `convert_stream()` 或 `convert_local()`）。更多信息请参阅下文的[安全说明](#安全说明)。

MarkItDown 是一个轻量级 Python 工具，用于将各种文件转换为 Markdown，供 LLM 和相关文本分析管道使用。为此，它最类似于 [textract](https://github.com/deanmalmgren/textract)，但专注于将重要的文档结构和内容保留为 Markdown（包括标题、列表、表格、链接等）。输出通常相当可读且对人类友好，但它的设计目标是供文本分析工具消费——对人类消费的高保真文档转换，可能不是最佳选择。

MarkItDown 目前支持从以下格式转换：

- PDF
- PowerPoint
- Word
- Excel
- 图片（EXIF 元数据和图片说明）
- 音频（EXIF 元数据和语音转录）
- HTML
- 基于文本的格式（CSV、JSON、XML）
- ZIP 文件（遍历内容）
- YouTube URL
- EPub
- ……以及更多！

注意：图片说明和语音转录依赖网页托管服务。

## 为什么选择 Markdown？

Markdown 非常接近纯文本，标记极少，但仍能表示重要的文档结构。OpenAI 的 GPT-4o 等主流 LLM 原生就会“说”Markdown，而且经常在回复中主动使用它。这表明它们在大量 Markdown 格式文本上训练过，并能很好地理解它。附带的一点好处是，Markdown 约定也非常省 token。

## 前置要求

MarkItDown 需要 Python 3.10 到 3.14。建议使用虚拟环境，避免依赖冲突。

使用标准 Python 安装，可用以下命令创建和激活虚拟环境：

```bash
python -m venv .venv
source .venv/bin/activate
```

如果使用 `uv`，可以这样创建虚拟环境：

```bash
uv venv --python=3.12 .venv
source .venv/bin/activate
# 注意：在此虚拟环境中安装包时，请务必使用 'uv pip install'，而不仅仅是 'pip install'
```

如果使用 Anaconda，可以这样创建虚拟环境：

```bash
conda create -n markitdown python=3.12
conda activate markitdown
```

## 安装

安装 MarkItDown 请使用 pip：`pip install 'markitdown[all]'`。也可以从源码安装：

```bash
git clone git@github.com:microsoft/markitdown.git
cd markitdown
pip install -e 'packages/markitdown[all]'
```

## 使用方法

### 命令行

```bash
markitdown path-to-file.pdf > document.md
```

也可以用 `-o` 指定输出文件：

```bash
markitdown path-to-file.pdf -o document.md
```

还可以通过管道传输内容：

```bash
cat path-to-file.pdf | markitdown
```

### 可选依赖项

MarkItDown 具有用于激活各种文件格式的可选依赖项。前面我们用 `[all]` 安装全部可选依赖，但也可以单独安装，以便更精细地控制。例如：

```bash
pip install 'markitdown[pdf, docx, pptx]'
```

只会安装 PDF、DOCX 和 PPTX 文件所需的依赖项。

目前可选依赖项如下：

- `[all]` 安装全部可选依赖项
- `[pptx]` 安装 PowerPoint 文件的依赖项
- `[docx]` 安装 Word 文件的依赖项
- `[xlsx]` 安装 Excel 文件的依赖项
- `[xls]` 安装旧版 Excel 文件的依赖项
- `[pdf]` 安装 PDF 文件的依赖项
- `[outlook]` 安装 Outlook 消息的依赖项
- `[az-doc-intel]` 安装 Azure Document Intelligence 的依赖项
- `[az-content-understanding]` 安装 Azure Content Understanding 的依赖项
- `[audio-transcription]` 安装 wav 和 mp3 文件音频转录的依赖项
- `[youtube-transcription]` 安装获取 YouTube 视频转录的依赖项

### 插件

MarkItDown 还支持第三方插件。插件默认禁用。要列出已安装的插件：

```bash
markitdown --list-plugins
```

启用插件用：

```bash
markitdown --use-plugins path-to-file.pdf
```

要查找可用插件，请在 GitHub 上搜索标签 `#markitdown-plugin`。要开发插件，请参阅 `packages/markitdown-sample-plugin`。

#### markitdown-ocr 插件

`markitdown-ocr` 插件为 PDF、DOCX、PPTX 和 XLSX 转换器添加了 OCR 支持，使用 LLM Vision 从嵌入的图片中提取文本——与 MarkItDown 已经用于图片说明的 `llm_client` / `llm_model` 写法相同。不需要新的 ML 库或二进制依赖项。

**安装：**

```bash
pip install markitdown-ocr
pip install openai  # 或任何 OpenAI 兼容的客户端
```

**用法：**

传入与图片说明相同的 `llm_client` 和 `llm_model`：

```python
from markitdown import MarkItDown
from openai import OpenAI

md = MarkItDown(
    enable_plugins=True,
    llm_client=OpenAI(),
    llm_model="gpt-4o",
)
result = md.convert("document_with_images.pdf")
print(result.markdown)
```

如果没有提供 `llm_client`，插件仍然会加载，但 OCR 会被静默跳过，改用标准的内置转换器。

详细文档请参阅 [`packages/markitdown-ocr/README.md`](packages/markitdown-ocr/README.md)。

### Azure Content Understanding

[Azure Content Understanding](https://learn.microsoft.com/azure/ai-services/content-understanding/) 提供更高质量的转换，支持结构化字段提取（以 YAML 前置元数据输出）、多模态（文档、图片、音频、视频），且分析器可配置。

**安装：** `pip install 'markitdown[az-content-understanding]'`

#### 何时使用 Content Understanding

当你需要内置转换器或 Document Intelligence 转换器之外的能力时，Content Understanding 是理想选择：

- **音频和视频文件**——视频只有 Content Understanding 能处理，音频则是更高质量的云端选项。内置转换器不支持视频，音频转录也只是基础功能。
- **结构化字段提取**——[预置](https://learn.microsoft.com/azure/ai-services/content-understanding/concepts/prebuilt-analyzers)或[自定义](https://learn.microsoft.com/azure/ai-services/content-understanding/how-to/customize-analyzer-content-understanding-studio?tabs=portal)分析器可以提取特定领域的字段（发票金额、收据日期、合同条款），并序列化为 YAML 前置元数据输出。内置转换器和 Document Intelligence 都不提供此能力。
- **更高质量的文档提取**——云端的版面分析和 OCR，适合扫描件 PDF、复杂表格和多页文档。
- **一个接口覆盖全部模态**——单个 `cu_endpoint` 即可处理文档、图片、音频和视频，并自动选择分析器。

| 能力              | 内置转换器           | Azure Document Intelligence          | Azure Content Understanding      |
| ----------------- | -------------------- | ------------------------------------ | -------------------------------- |
| 文档转换          | 离线、按格式提取     | 云端版面提取                         | 云端多模态提取                   |
| 结构化字段        | 不提供               | 从模型或查询字段导出 YAML 前置元数据 | 从分析器字段导出 YAML 前置元数据 |
| 自定义分析器/模型 | 不支持               | 用 `docintel_model_id` 支持          | 用 `cu_analyzer_id` 支持         |
| 音频和视频        | 基础音频，不支持视频 | 不支持                               | 支持音频和视频分析器             |
| 成本              | 只用本地计算         | 调用 Azure API 按次计费              | 调用 Azure API 按次计费          |

**命令行：**

```bash
markitdown path-to-file.pdf --use-cu --cu-endpoint "<content_understanding_endpoint>"
```

端点也可以在环境变量里设置一次，调用方只需 `--use-cu`：

```bash
export MARKITDOWN_CU_ENDPOINT="<content_understanding_endpoint>"
markitdown path-to-file.pdf --use-cu
```

**Python API：**

```python
from markitdown import MarkItDown

# 零配置——按文件类型自动选择分析器
md = MarkItDown(cu_endpoint="<content_understanding_endpoint>")
result = md.convert("report.pdf")   # 文档 → prebuilt-documentSearch
result = md.convert("meeting.mp4")  # 视频 → prebuilt-videoSearch
result = md.convert("call.wav")     # 音频 → prebuilt-audioSearch
print(result.markdown)
```

**使用自定义分析器**（做领域相关的字段提取）：

```python
md = MarkItDown(
    cu_endpoint="<content_understanding_endpoint>",
    cu_analyzer_id="my-invoice-analyzer",
)
result = md.convert("invoice.pdf")
print(result.markdown)
# 输出包含提取字段的 YAML 前置元数据：
# ---
# contentType: document
# fields:
#   VendorName: CONTOSO LTD.
#   InvoiceDate: '2019-11-15'
# ---
# <!-- page 1 -->
# ...
```

设置 `cu_analyzer_id` 后，转换器会按分析器所属的模态，自动把它限制在兼容的文件类型上。不兼容的类型（例如用文档分析器处理音频文件）会自动改走默认的预置分析器。

**成本提示：** 每调用一次走 Content Understanding 的 `convert()`，都是一次计费的 Azure API 调用。用 `cu_file_types` 可以限制哪些格式走 Content Understanding：

```python
from markitdown.converters import ContentUnderstandingFileType

md = MarkItDown(
    cu_endpoint="<content_understanding_endpoint>",
    cu_file_types=[ContentUnderstandingFileType.PDF],  # 只有 PDF 走 CU
)
```

Azure Content Understanding 的更多信息见[这里](https://learn.microsoft.com/azure/ai-services/content-understanding/)。

### Azure Document Intelligence

使用 Microsoft Document Intelligence 转换：

```bash
export AZURE_API_KEY="<document_intelligence_api_key>"
markitdown path-to-file.pdf -o document.md -d -e "<document_intelligence_endpoint>"
```

端点也可以在环境变量里设置一次，调用方只需 `-d`：

```bash
export MARKITDOWN_DOCINTEL_ENDPOINT="<document_intelligence_endpoint>"
markitdown path-to-file.pdf -o document.md -d
```

如果没有设置 `AZURE_API_KEY`，MarkItDown 会改用 `DefaultAzureCredential` 认证。

也可以在命令行选模型、配置分析附加功能或请求字段：

```bash
markitdown document.pdf --use-docintel \
  --endpoint "<document_intelligence_endpoint>" \
  --docintel-model-id prebuilt-layout \
  --docintel-features "ocrHighResolution,styleFont" \
  --docintel-query-fields "Title,Author"
```

默认不启用任何分析附加功能。用 `--docintel-features` 开启，或用 `--docintel-features none` 明确声明不启用。分析附加功能和查询字段只对支持 OCR 的输入（例如 PDF 和图片）生效。

可用的附加功能有 `barcodes`、`formulas`、`keyValuePairs`、`languages`、`ocrHighResolution` 和 `styleFont`。其中 `formulas`、`ocrHighResolution`、`styleFont` 会额外收费，`queryFields` 附加功能也是额外收费，且价格与其他附加功能不同。详见 [Document Intelligence 附加功能文档](https://learn.microsoft.com/azure/ai-services/document-intelligence/concept/add-on-capabilities?view=doc-intel-4.0.0)和[价格页](https://azure.microsoft.com/pricing/details/document-intelligence/)。

Azure Document Intelligence 资源的设置方法见[这里](https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/how-to-guides/create-document-intelligence-resource?view=doc-intel-4.0.0)。

### Python API

Python 中的基本用法：

```python
from markitdown import MarkItDown

md = MarkItDown(enable_plugins=False)  # 设置为 True 以启用插件
result = md.convert("test.xlsx")
print(result.markdown)
```

用 API 密钥做 Document Intelligence 转换：

```python
from azure.core.credentials import AzureKeyCredential
from markitdown import MarkItDown

md = MarkItDown(
    docintel_endpoint="<document_intelligence_endpoint>",
    docintel_credential=AzureKeyCredential("<document_intelligence_api_key>"),
)
result = md.convert("test.pdf")
print(result.markdown)
```

省略 `docintel_credential` 时，若设置了 `AZURE_API_KEY` 就用它，否则用 `DefaultAzureCredential`。

配置模型、分析附加功能和结构化查询字段：

```python
from azure.ai.documentintelligence.models import DocumentAnalysisFeature
from markitdown import MarkItDown

md = MarkItDown(
    docintel_endpoint="<document_intelligence_endpoint>",
    docintel_model_id="prebuilt-layout",
    docintel_features=[
        DocumentAnalysisFeature.OCR_HIGH_RESOLUTION,
        DocumentAnalysisFeature.STYLE_FONT,
    ],
    docintel_query_fields=["Title", "Author"],
)
result = md.convert("test.pdf")
print(result.markdown)
```

省略 `docintel_features`，或设为 `docintel_features=[]`，表示不请求任何分析附加功能。提供查询字段时，MarkItDown 会自动启用必需的 `queryFields` 附加功能。

返回结构化字段的模型会把字段以 YAML 前置元数据的形式放在 Markdown 开头。单篇文档使用顶层的 `fields` 映射；服务返回多篇文档时，前置元数据改用按服务返回顺序排列的 `documents` 列表，每篇文档各有一份 `fields` 映射。没有提取到字段的文档在列表里保留空映射；如果所有文档字段都为空，就不输出前置元数据。选择组表示为被选中值组成的列表。

如需用大语言模型做图片描述（目前仅支持 pptx 和图片文件），提供 `llm_client` 和 `llm_model`：

```python
from markitdown import MarkItDown
from openai import OpenAI

client = OpenAI(max_retries=5)
md = MarkItDown(llm_client=client, llm_model="gpt-4o", llm_prompt="可选的自定义提示")
result = md.convert("example.jpg")
print(result.markdown)
```

`max_retries` 控制 OpenAI 客户端对可重试错误的自动重试次数（默认 2 次）；设为 `5` 可以最多尝试 6 次并带退避。见 [OpenAI SDK 重试文档](https://github.com/openai/openai-python#retries)。

只要有一次尝试成功，图片转换就正常继续。如果重试用尽后客户端仍抛错，或遇到不可重试错误，MarkItDown 会尝试其他适用的转换器，只有当全部失败时才抛 `FileConversionException`。

### Docker

```sh
docker build -t markitdown:latest .
docker run --rm -i markitdown:latest < ~/your-file.pdf > output.md
```

## 贡献

在动手做重要修改前，请先阅读[贡献范围](#贡献范围)，它说明了本仓库接受和不接受的工作内容。

本项目欢迎贡献和建议。大多数贡献需要你同意贡献者许可协议（CLA），声明你有权并确实授予我们使用你贡献的权利。详情见 https://cla.opensource.microsoft.com。

提交拉取请求时，CLA 机器人会自动判断你是否需要签署 CLA，并按机器人说明处理（例如状态检查、评论）。只需按机器人说明操作。在所有使用同一 CLA 的仓库里，你只需要签一次。

本项目已采用 [Microsoft 开源行为准则](https://opensource.microsoft.com/codeofconduct/)。
行为准则常见问题见[行为准则 FAQ](https://opensource.microsoft.com/codeofconduct/faq/)，或通过 [opencode@microsoft.com](mailto:opencode@microsoft.com) 联系我们，提出其他问题或意见。

### 贡献范围

MarkItDown 是供 LLM 和文本分析管道把文件转成 Markdown 的 Python 工具。本仓库旨在提供可嵌入其他系统的 Python 库，而不是基于它们构建的终端应用。

#### 接受的工作

- 提高现有转换器的保真度（新格式很少新增——尤其是需要引入新依赖时。多数情况下，新格式更适合通过[在不动本仓库的前提下扩展 MarkItDown](#在不修改本仓库的前提下扩展-markitdown)以第三方插件方式支持。）
- 修复缺陷、提升性能、安全修复
- `markitdown` 命令行接口
- `markitdown-mcp` 包
- 测试、文档和开发工具

#### 不接受的工作

不能接受额外新增的应用、服务或服务器，包括：

- 网页服务器、REST 或 HTTP API、托管转换服务
- 网页前端和浏览器界面
- 桌面和移动应用（PyQt、PySide、Tkinter、Electron、Flutter 等）

这类项目确实有用，我们宁愿它们茁壮成长，也不愿直接回绝。如果你想为 MarkItDown 提供网页服务、API 或图形应用，请维护一个单独的包或项目，并依赖 [PyPI 上的 `markitdown`](https://pypi.org/project/markitdown/)。

### 在不修改本仓库的前提下扩展 MarkItDown

MarkItDown 支持第三方插件，因此新格式的支持可以脱离本仓库独立发布和安装：

```sh
markitdown --list-plugins
markitdown --use-plugins path-to-file.pdf
```

入门请看 `packages/markitdown-sample-plugin`，并给你的仓库打上 `#markitdown-plugin` 标签，方便他人找到。

### 如何贡献

你可以通过查看问题或帮助审查 PR 来贡献。我们也标记了一些为“开放贡献”和“开放审查”的问题与 PR，以帮助社区贡献。这些标签是建议性质的；在上述范围内的贡献都欢迎。

<div align="center">

|          | 全部                                                       | 特别需要社区帮助                                                                                                            |
| -------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **问题** | [所有问题](https://github.com/microsoft/markitdown/issues) | [开放贡献的问题](https://github.com/microsoft/markitdown/issues?q=is%3Aissue+is%3Aopen+label%3A%22open+for+contribution%22) |
| **PR**   | [所有 PR](https://github.com/microsoft/markitdown/pulls)   | [开放审查的 PR](https://github.com/microsoft/markitdown/pulls?q=is%3Apr+is%3Aopen+label%3A%22open+for+reviewing%22)         |

</div>

### 运行测试和检查

- 进入 MarkItDown 包目录：

  ```sh
  cd packages/markitdown
  ```

- 在你的环境中安装 `hatch` 并运行测试：

  ```sh
  pip install hatch  # 其他安装方式见：https://hatch.pypa.io/dev/install/
  hatch shell
  hatch test
  ```

  （替代方案）使用已装好全部依赖的 Devcontainer：

  ```sh
  # 在 Devcontainer 中重新打开项目并运行：
  hatch test
  ```

- 提交 PR 前运行 pre-commit 检查：`pre-commit run --all-files`

### 安全说明

MarkItDown 以当前进程的权限进行文件与网络读写。和 `open()` 或 `requests.get()` 一样，它能访问进程自身有权访问的资源。

**清理输入：** 不要把不可信输入直接交给 MarkItDown。如果输入的任何部分可能由不可信用户或系统控制（例如在托管服务或服务端应用里），调用 MarkItDown 前必须先校验并加以限制。根据环境不同，可以包括限制文件路径、限制可访问的 URI 协议和网络地址，以及屏蔽私有地址、回环地址、链路本地地址和元数据服务地址。

**只调用需要的转换方法：** 优先使用最窄的转换接口。MarkItDown 的 `convert()` 方法故意写得宽松，能处理本地文件、远程 URI 和字节流。如果应用只需要读本地文件，改调用 `convert_local()`。如果需要更细粒度控制 URI 获取，就自己用 `requests.get()` 取回响应，再交给 `convert_response()`。控制最强的做法是自己打开要转换的输入流，再调用 `convert_stream()`。

虽然 MarkItDown 内部有一些资源限制，调用方仍需自己配置进程或沙箱的资源上限，防止资源被耗尽。

另外，图片说明、语音转录、Azure Document Intelligence 和 Azure Content Understanding 都依赖网页托管服务才能工作。如果只想本地运行，只安装你确实需要和愿意使用的可选依赖。

## 商标

本项目可能包含项目、产品或服务的商标或徽标。Microsoft 商标或徽标的使用须遵守并遵循
[Microsoft 商标和品牌指南](https://www.microsoft.com/en-us/legal/intellectualproperty/trademarks/usage/general)。
在修改版本中使用 Microsoft 商标或徽标不得引起混淆，也不得暗示获得了 Microsoft 的赞助。
任何第三方商标或徽标的使用均受这些第三方政策的约束。
