<?php

declare(strict_types=1);

namespace GeoPlot\Yii2;

use yii\web\AssetBundle;

/**
 * Asset bundle for the GeoPlot Yii2 widget.
 */
class PlotAsset extends AssetBundle
{
    /**
     * Asset source directory.
     *
     * @var string
     */
    public $sourcePath = __DIR__ . '/../assets';

    /**
     * CSS files.
     *
     * @var array
     */
    public $css = [
        'css/geoplot.css',
    ];

    /**
     * JavaScript files.
     *
     * @var array
     */
    public $js = [
        'js/geoplot.js',
    ];

    /**
     * Asset dependencies.
     *
     * @var array
     */
    public $depends = [
        'yii\web\YiiAsset',
    ];
}
