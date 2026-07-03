<?php

declare(strict_types=1);

namespace GeoPlot\Yii2;

use GeoPlot\Plot as CorePlot;
use yii\base\Widget;

class Plot extends Widget
{
    /**
     * @var \GeoPlot\Dataset[]|array[]
     */
    public $datasets = [];

    /**
     * Width of the plot.
     *
     * @var string
     */
    public $width = '100%';

    /**
     * Height of the plot.
     *
     * @var string
     */
    public $height = '600px';

    /**
     * Minimum zoom level.
     *
     * @var int|float
     */
    public $minZoom = 1;

    /**
     * Maximum zoom level for dense datasets.
     *
     * @var int|float
     */
    public $maxZoom = 200;

    /**
     * Additional HTML attributes.
     *
     * @var array
     */
    public $options = [];

    public function run()
    {
        PlotAsset::register($this->view);

        return (new CorePlot([
            'id' => $this->getId(),
            'datasets' => $this->datasets,
            'width' => $this->width,
            'height' => $this->height,
            'minZoom' => $this->minZoom,
            'maxZoom' => $this->maxZoom,
            'options' => $this->options,
            'includeAssets' => false,
        ]))->render();
    }
}
