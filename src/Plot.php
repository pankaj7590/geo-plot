<?php

declare(strict_types=1);

namespace GeoPlot;

/**
 * Framework-independent plot renderer.
 */
class Plot
{
    /**
     * @var int
     */
    protected static $counter = 0;

    /**
     * @var array
     */
    protected $config;

    public function __construct(array $config = [])
    {
        $this->config = $this->normalizeConfig($config);
    }

    public function render(): string
    {
        $html = '';

        if ($this->config['includeAssets']) {
            $html .= $this->renderAssets();
        }

        $html .= $this->renderContainer();
        $html .= $this->renderScript();

        return $html;
    }

    protected function normalizeConfig(array $config): array
    {
        $id = isset($config['id']) && $config['id'] !== ''
            ? (string) $config['id']
            : $this->generateId();

        return [
            'id' => $id,
            'datasets' => $this->normalizeDatasets($config['datasets'] ?? []),
            'width' => $config['width'] ?? '100%',
            'height' => $config['height'] ?? '600px',
            'minZoom' => $config['minZoom'] ?? 1,
            'maxZoom' => $config['maxZoom'] ?? 200,
            'options' => $config['options'] ?? [],
            'includeAssets' => $config['includeAssets'] ?? true,
        ];
    }

    protected function normalizeDatasets(array $datasets): array
    {
        $normalized = [];

        foreach ($datasets as $dataset) {
            if ($dataset instanceof Dataset) {
                $normalized[] = $dataset->toArray();
                continue;
            }

            if (is_array($dataset)) {
                $normalized[] = $dataset;
            }
        }

        return $normalized;
    }

    protected function renderAssets(): string
    {
        return sprintf(
            "<style>\n%s\n</style>\n<script>\n%s\n</script>\n",
            file_get_contents(__DIR__ . '/assets/css/geoplot.css'),
            file_get_contents(__DIR__ . '/assets/js/geoplot.js')
        );
    }

    protected function renderContainer(): string
    {
        $options = array_merge(
            [
                'id' => $this->config['id'],
                'class' => 'geoplot-container',
                'style' => sprintf(
                    'width:%s;height:%s;',
                    $this->config['width'],
                    $this->config['height']
                ),
            ],
            $this->config['options']
        );

        return sprintf(
            "%s\n",
            $this->tag('div', $this->tag('canvas', ''), $options)
        );
    }

    protected function renderScript(): string
    {
        return sprintf(
            "<script>(function(){var config=%s;function init(){new GeoPlot(config);}if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',init);}else{init();}})();</script>\n",
            $this->jsonEncode($this->getClientConfig())
        );
    }

    protected function getClientConfig(): array
    {
        return [
            'id' => $this->config['id'],
            'datasets' => $this->config['datasets'],
            'minZoom' => $this->config['minZoom'],
            'maxZoom' => $this->config['maxZoom'],
        ];
    }

    protected function tag(string $name, string $content = '', array $attributes = []): string
    {
        return sprintf(
            '<%s%s>%s</%s>',
            $name,
            $this->renderAttributes($attributes),
            $content,
            $name
        );
    }

    protected function renderAttributes(array $attributes): string
    {
        $html = '';

        foreach ($attributes as $name => $value) {
            if ($value === null || $value === false) {
                continue;
            }

            if ($value === true) {
                $html .= ' ' . $this->escape((string) $name);
                continue;
            }

            $html .= sprintf(
                ' %s="%s"',
                $this->escape((string) $name),
                $this->escape((string) $value)
            );
        }

        return $html;
    }

    protected function jsonEncode(array $data): string
    {
        return json_encode(
            $data,
            JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_AMP | JSON_HEX_QUOT
        );
    }

    protected function escape(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }

    protected function generateId(): string
    {
        self::$counter++;

        return 'geoplot-' . self::$counter;
    }
}
